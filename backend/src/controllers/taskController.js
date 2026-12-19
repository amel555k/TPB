import Project from '../models/Project.js';
import Task from '../models/Task.js';
import User from '../models/User.js';
import { HttpError } from '../middleware/errorHandler.js';
import {
  ensureJsonObject,
  parseDueDate,
  parseOptionalDescription,
  parsePositiveInt,
  parseRequiredString,
  parseTaskStatus,
} from '../middleware/validate.js';

async function ensureProjectExists(projectId) {
  const project = await Project.findById(projectId);
  if (!project) {
    throw new HttpError(404, 'Projekat nije pronađen.');
  }
  return project;
}

async function parseAndVerifyTaskPayload(rawBody, { statusRequired }) {
  const body = ensureJsonObject(rawBody);
  const title = parseRequiredString(body.title, 'title', { maxLength: 200 });
  const description = parseOptionalDescription(body.description);
  const dueDate = parseDueDate(body.dueDate);
  const assigneeId = parsePositiveInt(body.assigneeId, 'assigneeId');
  const status = parseTaskStatus(body.status, { required: statusRequired });

  const assignee = await User.findById(assigneeId);
  if (!assignee) {
    throw new HttpError(400, 'Dodijeljeni član tima ne postoji.');
  }

  return { title, description, dueDate, assigneeId, status };
}

export async function listTasks(req, res, next) {
  try {
    const projectId = parsePositiveInt(req.params.projectId, 'projectId');
    await ensureProjectExists(projectId);

    const tasks = await Task.findByProjectId(projectId);
    res.status(200).json(tasks);
  } catch (error) {
    next(error);
  }
}

export async function createTask(req, res, next) {
  try {
    const projectId = parsePositiveInt(req.params.projectId, 'projectId');
    await ensureProjectExists(projectId);

    const payload = await parseAndVerifyTaskPayload(req.body, {
      statusRequired: false,
    });
    const task = await Task.create({ projectId, ...payload });
    res.status(201).json(task);
  } catch (error) {
    next(error);
  }
}

export async function getTask(req, res, next) {
  try {
    const projectId = parsePositiveInt(req.params.projectId, 'projectId');
    const taskId = parsePositiveInt(req.params.taskId, 'taskId');
    await ensureProjectExists(projectId);

    const task = await Task.findByIdInProject(projectId, taskId);
    if (!task) {
      throw new HttpError(404, 'Zadatak nije pronađen u zadanom projektu.');
    }

    res.status(200).json(task);
  } catch (error) {
    next(error);
  }
}

export async function updateTask(req, res, next) {
  try {
    const projectId = parsePositiveInt(req.params.projectId, 'projectId');
    const taskId = parsePositiveInt(req.params.taskId, 'taskId');
    await ensureProjectExists(projectId);

    const payload = await parseAndVerifyTaskPayload(req.body, {
      statusRequired: true,
    });
    const task = await Task.update(projectId, taskId, payload);
    if (!task) {
      throw new HttpError(404, 'Zadatak nije pronađen u zadanom projektu.');
    }

    res.status(200).json(task);
  } catch (error) {
    next(error);
  }
}

export async function deleteTask(req, res, next) {
  try {
    const projectId = parsePositiveInt(req.params.projectId, 'projectId');
    const taskId = parsePositiveInt(req.params.taskId, 'taskId');
    await ensureProjectExists(projectId);

    const deleted = await Task.delete(projectId, taskId);
    if (!deleted) {
      throw new HttpError(404, 'Zadatak nije pronađen u zadanom projektu.');
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
