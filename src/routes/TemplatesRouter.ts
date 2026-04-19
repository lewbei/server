import express from 'express';

import RequireAuthentication from './middleware/RequireAuthentication';
import TemplatesController from '../controllers/TemplatesController';
import TemplatesRepository from '../data_layer/TemplatesRepository';
import { getDatabase } from '../data_layer';
import { TemplateService } from '../services/TemplatesService/TemplateService';
import { getDefaultTemplates } from '../services/DefaultTemplatesService';

const TemplatesRouter = () => {
  const router = express.Router();

  const database = getDatabase();
  const controller = new TemplatesController(
    new TemplateService(new TemplatesRepository(database))
  );

  /**
   * @swagger
   * /api/templates/create:
   *   post:
   *     summary: Create template
   *     description: Create a new Anki card template for the authenticated user
   *     tags: [Templates]
   *     security:
   *       - bearerAuth: []
   *       - cookieAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - name
   *               - frontTemplate
   *               - backTemplate
   *             properties:
   *               name:
   *                 type: string
   *                 description: Template name
   *               frontTemplate:
   *                 type: string
   *                 description: HTML template for the front of the card
   *               backTemplate:
   *                 type: string
   *                 description: HTML template for the back of the card
   *               css:
   *                 type: string
   *                 description: CSS styling for the template
   *               description:
   *                 type: string
   *                 description: Template description
   *     responses:
   *       201:
   *         description: Template created successfully
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 id:
   *                   type: string
   *                   description: Template ID
   *                 message:
   *                   type: string
   *                   description: Success message
   *       400:
   *         description: Invalid template data
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       401:
   *         description: Authentication required
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  router.post('/api/templates/create', RequireAuthentication, (req, res) =>
    controller.createTemplate(req, res)
  );

  /**
   * @swagger
   * /api/templates/delete:
   *   post:
   *     summary: Delete template
   *     description: Delete a template created by the authenticated user
   *     tags: [Templates]
   *     security:
   *       - bearerAuth: []
   *       - cookieAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - id
   *             properties:
   *               id:
   *                 type: string
   *                 description: Template ID to delete
   *     responses:
   *       200:
   *         description: Template deleted successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Success'
   *       401:
   *         description: Authentication required
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       404:
   *         description: Template not found
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  router.post('/api/templates/delete', RequireAuthentication, (req, res) =>
    controller.deleteTemplate(req, res)
  );

  /**
   * @swagger
   * /api/templates/export:
   *   post:
   *     summary: Export template as APKG
   *     description: Generate and download an Anki package file from a note type definition
   *     tags: [Templates]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - noteType
   *             properties:
   *               noteType:
   *                 type: object
   *                 description: Anki note type definition
   *               previewData:
   *                 type: object
   *                 description: Field values for the example card
   *     responses:
   *       200:
   *         description: APKG file download
   *         content:
   *           application/octet-stream:
   *             schema:
   *               type: string
   *               format: binary
   *       400:
   *         description: Invalid note type data
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  router.post('/api/templates/export', (req, res) =>
    controller.exportTemplate(req, res)
  );

  /**
   * @swagger
   * /api/templates/defaults:
   *   get:
   *     summary: List built-in starter templates
   *     description: Returns the hard-coded default Anki note-type templates used to seed the Edit Templates UI.
   *     tags: [Templates]
   *     responses:
   *       200:
   *         description: Array of default templates
   */
  router.get('/api/templates/defaults', (_req, res) => {
    res.json(getDefaultTemplates());
  });

  /**
   * @swagger
   * /api/templates/user:
   *   get:
   *     summary: Get the authenticated user's saved template data
   *     description: Returns { templates, hiddenIds } for the current user, or empty defaults if none saved.
   *     tags: [Templates]
   *     security:
   *       - bearerAuth: []
   *       - cookieAuth: []
   *     responses:
   *       200:
   *         description: User's template payload
   *       401:
   *         description: Authentication required
   *       500:
   *         description: Failed to load templates
   */
  router.get('/api/templates/user', RequireAuthentication, (req, res) =>
    controller.getUserData(req, res)
  );

  /**
   * @swagger
   * /api/templates/user:
   *   put:
   *     summary: Save the authenticated user's template data
   *     description: Persists { templates, hiddenIds } for the current user.
   *     tags: [Templates]
   *     security:
   *       - bearerAuth: []
   *       - cookieAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               templates:
   *                 type: array
   *               hiddenIds:
   *                 type: array
   *                 items:
   *                   type: string
   *     responses:
   *       200:
   *         description: Saved
   *       400:
   *         description: Failed to save templates
   *       401:
   *         description: Authentication required
   */
  router.put('/api/templates/user', RequireAuthentication, (req, res) =>
    controller.saveUserData(req, res)
  );

  return router;
};

export default TemplatesRouter;
