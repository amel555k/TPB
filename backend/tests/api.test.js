import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import session from 'express-session';
import bcrypt from 'bcryptjs';
import createApp from '../src/app.js';
import User from '../src/models/User.js';
import Project from '../src/models/Project.js';
import Task from '../src/models/Task.js';

describe('TPB API routes', () => {
  let server;
  let baseUrl;
  let cookieHeader = '';

  const users = [
    { id: 1, name: 'Samer', email: 'samer@tpb.local' },
    { id: 2, name: 'Amel', email: 'amel@tpb.local' },
  ];
  let projects = [];
  let tasks = [];
  let nextProjectId = 1;
  let nextTaskId = 1;
  let passwordHash;

  const originals = {
    userFindAll: User.findAll,
    userFindById: User.findById,
    userFindByEmail: User.findByEmail,
    projectFindAll: Project.findAll,
    projectFindById: Project.findById,
    projectCreate: Project.create,
    projectUpdate: Project.update,
    projectDelete: Project.delete,
    taskFindByProjectId: Task.findByProjectId,
    taskFindByIdInProject: Task.findByIdInProject,
    taskCreate: Task.create,
    taskUpdate: Task.update,
    taskDelete: Task.delete,
  };

  before(async () => {
    passwordHash = await bcrypt.hash('password123', 4);

    User.findAll = async () => users;
    User.findById = async (id) => users.find((u) => u.id === id) ?? null;
    User.findByEmail = async (email) => {
      const found = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
      return found ? { ...found, passwordHash } : null;
    };

    Project.findAll = async () => projects;
    Project.findById = async (id) => projects.find((p) => p.id === id) ?? null;
    Project.create = async ({ name, description }) => {
      const created = { id: nextProjectId++, name, description };
      projects.push(created);
      return created;
    };
    Project.update = async (id, { name, description }) => {
      const project = projects.find((p) => p.id === id);
      if (!project) return null;
      project.name = name;
      project.description = description;
      return project;
    };
    Project.delete = async (id) => {
      const beforeLen = projects.length;
      projects = projects.filter((p) => p.id !== id);
      tasks = tasks.filter((t) => t.projectId !== id);
      return projects.length < beforeLen;
    };

    Task.findByProjectId = async (projectId) =>
      tasks.filter((t) => t.projectId === projectId);
    Task.findByIdInProject = async (projectId, taskId) =>
      tasks.find((t) => t.projectId === projectId && t.id === taskId) ?? null;
    Task.create = async (data) => {
      const created = { id: nextTaskId++, ...data };
      tasks.push(created);
      return created;
    };
    Task.update = async (projectId, taskId, data) => {
      const task = tasks.find((t) => t.projectId === projectId && t.id === taskId);
      if (!task) return null;
      Object.assign(task, data);
      return task;
    };
    Task.delete = async (projectId, taskId) => {
      const beforeLen = tasks.length;
      tasks = tasks.filter((t) => !(t.projectId === projectId && t.id === taskId));
      return tasks.length < beforeLen;
    };

    const app = createApp({ sessionStore: new session.MemoryStore() });
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    Object.assign(User, {
      findAll: originals.userFindAll,
      findById: originals.userFindById,
      findByEmail: originals.userFindByEmail,
    });
    Object.assign(Project, {
      findAll: originals.projectFindAll,
      findById: originals.projectFindById,
      create: originals.projectCreate,
      update: originals.projectUpdate,
      delete: originals.projectDelete,
    });
    Object.assign(Task, {
      findByProjectId: originals.taskFindByProjectId,
      findByIdInProject: originals.taskFindByIdInProject,
      create: originals.taskCreate,
      update: originals.taskUpdate,
      delete: originals.taskDelete,
    });
    await new Promise((resolve) => server.close(resolve));
  });

  it('rejects unauthenticated access and malformed login payloads', async () => {
    const projectsRes = await fetch(`${baseUrl}/api/projects`);
    assert.equal(projectsRes.status, 401);

    const meRes = await fetch(`${baseUrl}/api/auth/me`);
    assert.equal(meRes.status, 401);

    const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, { method: 'POST' });
    assert.equal(logoutRes.status, 401);

    const malformedJsonRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{bad json',
    });
    assert.equal(malformedJsonRes.status, 400);

    const emptyLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: '', password: '' }),
    });
    assert.equal(emptyLoginRes.status, 400);

    const wrongPassRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'samer@tpb.local', password: ' password123 ' }),
    });
    assert.equal(wrongPassRes.status, 401);
  });

  it('handles full auth, projects, tasks, validation, scoping, and logout flow', async () => {
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'samer@tpb.local', password: 'password123' }),
    });
    assert.equal(loginRes.status, 200);
    const setCookie = loginRes.headers.get('set-cookie');
    assert.ok(setCookie);
    assert.match(setCookie, /HttpOnly/i);
    cookieHeader = setCookie.split(';')[0];

    const meRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Cookie: cookieHeader },
    });
    assert.equal(meRes.status, 200);
    assert.deepEqual(await meRes.json(), {
      id: 1,
      name: 'Samer',
      email: 'samer@tpb.local',
    });

    const usersRes = await fetch(`${baseUrl}/api/users`, {
      headers: { Cookie: cookieHeader },
    });
    assert.equal(usersRes.status, 200);
    assert.equal((await usersRes.json()).length, 2);

    const emptyProjectsRes = await fetch(`${baseUrl}/api/projects`, {
      headers: { Cookie: cookieHeader },
    });
    assert.equal(emptyProjectsRes.status, 200);
    assert.deepEqual(await emptyProjectsRes.json(), []);

    const p1Res = await fetch(`${baseUrl}/api/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
      body: JSON.stringify({ name: 'TPB' }),
    });
    assert.equal(p1Res.status, 201);
    assert.deepEqual(await p1Res.json(), { id: 1, name: 'TPB', description: '' });

    const p2Res = await fetch(`${baseUrl}/api/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
      body: JSON.stringify({ name: 'Drugi', description: 'Opis' }),
    });
    assert.equal(p2Res.status, 201);

    const invalidProjectIdRes = await fetch(`${baseUrl}/api/projects/99999999999`, {
      headers: { Cookie: cookieHeader },
    });
    assert.equal(invalidProjectIdRes.status, 400);

    const missingProjectRes = await fetch(`${baseUrl}/api/projects/999`, {
      headers: { Cookie: cookieHeader },
    });
    assert.equal(missingProjectRes.status, 404);

    const updateProjectRes = await fetch(`${baseUrl}/api/projects/1`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
      body: JSON.stringify({ name: 'TPB Board', description: '   ' }),
    });
    assert.equal(updateProjectRes.status, 200);
    assert.deepEqual(await updateProjectRes.json(), {
      id: 1,
      name: 'TPB Board',
      description: '',
    });

    const createTaskRes = await fetch(`${baseUrl}/api/projects/1/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
      body: JSON.stringify({
        title: 'Napraviti bazu',
        dueDate: '2027-01-08',
        assigneeId: 2,
      }),
    });
    assert.equal(createTaskRes.status, 201);
    assert.deepEqual(await createTaskRes.json(), {
      id: 1,
      projectId: 1,
      title: 'Napraviti bazu',
      description: '',
      dueDate: '2027-01-08',
      assigneeId: 2,
      status: 'TODO',
    });

    // Task 1 belongs to project 1, so requesting it via project 2 must return 404
    const wrongProjectTaskRes = await fetch(`${baseUrl}/api/projects/2/tasks/1`, {
      headers: { Cookie: cookieHeader },
    });
    assert.equal(wrongProjectTaskRes.status, 404);

    const badDateRes = await fetch(`${baseUrl}/api/projects/1/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
      body: JSON.stringify({
        title: 'Test',
        dueDate: '2027-02-30',
        assigneeId: 2,
      }),
    });
    assert.equal(badDateRes.status, 400);

    const badAssigneeRes = await fetch(`${baseUrl}/api/projects/1/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
      body: JSON.stringify({
        title: 'Test',
        dueDate: '2027-01-08',
        assigneeId: 999,
      }),
    });
    assert.equal(badAssigneeRes.status, 400);

    const putMissingStatusRes = await fetch(`${baseUrl}/api/projects/1/tasks/1`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
      body: JSON.stringify({
        title: 'Napraviti bazu',
        dueDate: '2027-01-08',
        assigneeId: 2,
      }),
    });
    assert.equal(putMissingStatusRes.status, 400);

    const updateTaskRes = await fetch(`${baseUrl}/api/projects/1/tasks/1`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
      body: JSON.stringify({
        title: 'Napraviti bazu',
        description: 'Dodana šema',
        dueDate: '2027-01-08',
        assigneeId: 2,
        status: 'DONE',
      }),
    });
    assert.equal(updateTaskRes.status, 200);
    assert.equal((await updateTaskRes.json()).status, 'DONE');

    const deleteTaskRes = await fetch(`${baseUrl}/api/projects/1/tasks/1`, {
      method: 'DELETE',
      headers: { Cookie: cookieHeader },
    });
    assert.equal(deleteTaskRes.status, 204);
    assert.equal(await deleteTaskRes.text(), '');

    const deleteProjectRes = await fetch(`${baseUrl}/api/projects/1`, {
      method: 'DELETE',
      headers: { Cookie: cookieHeader },
    });
    assert.equal(deleteProjectRes.status, 204);
    assert.equal(await deleteProjectRes.text(), '');

    const unknownRouteRes = await fetch(`${baseUrl}/api/unknown`, {
      headers: { Cookie: cookieHeader },
    });
    assert.equal(unknownRouteRes.status, 404);

    const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
      method: 'POST',
      headers: { Cookie: cookieHeader },
    });
    assert.equal(logoutRes.status, 204);

    const meAfterLogoutRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Cookie: cookieHeader },
    });
    assert.equal(meAfterLogoutRes.status, 401);
  });
});
