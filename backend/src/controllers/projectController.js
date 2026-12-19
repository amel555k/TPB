import Project from '../models/Project.js';
import { HttpError } from '../middleware/errorHandler.js';
import {
  ensureJsonObject,
  parseOptionalDescription,
  parsePositiveInt,
  parseRequiredString,
} from '../middleware/validate.js';

export async function listProjects(req, res, next) {
  try {
    const projects = await Project.findAll();
    res.status(200).json(projects);
  } catch (error) {
    next(error);
  }
}

export async function createProject(req, res, next) {
  try {
    const body = ensureJsonObject(req.body);
    const name = parseRequiredString(body.name, 'name', { maxLength: 200 });
    const description = parseOptionalDescription(body.description);

    const project = await Project.create({ name, description });
    res.status(201).json(project);
  } catch (error) {
    next(error);
  }
}

export async function getProject(req, res, next) {
  try {
    const projectId = parsePositiveInt(req.params.projectId, 'projectId');
    const project = await Project.findById(projectId);

    if (!project) {
      throw new HttpError(404, 'Projekat nije pronađen.');
    }

    res.status(200).json(project);
  } catch (error) {
    next(error);
  }
}

export async function updateProject(req, res, next) {
  try {
    const projectId = parsePositiveInt(req.params.projectId, 'projectId');
    const body = ensureJsonObject(req.body);
    const name = parseRequiredString(body.name, 'name', { maxLength: 200 });
    const description = parseOptionalDescription(body.description);

    const project = await Project.update(projectId, { name, description });
    if (!project) {
      throw new HttpError(404, 'Projekat nije pronađen.');
    }

    res.status(200).json(project);
  } catch (error) {
    next(error);
  }
}

export async function deleteProject(req, res, next) {
  try {
    const projectId = parsePositiveInt(req.params.projectId, 'projectId');
    const deleted = await Project.delete(projectId);

    if (!deleted) {
      throw new HttpError(404, 'Projekat nije pronađen.');
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
