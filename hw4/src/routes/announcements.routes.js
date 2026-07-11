import { Router } from 'express';
import { 
  getAnnouncements, 
  getAnnouncementById, 
  createAnnouncement, 
  updateAnnouncement, 
  deleteAnnouncement 
} from '../controllers/announcements.controller.js';
import { 
  getAnnouncementsValidator, 
  idParamValidator, 
  createAnnouncementValidator, 
  updateAnnouncementValidator 
} from '../validators/announcements.validator.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

/**
 * @swagger
 * components:
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *   schemas:
 *     Announcement:
 *       type: object
 *       required:
 *         - title
 *         - description
 *         - price
 *         - category
 *         - contactInfo
 *       properties:
 *         id:
 *           type: integer
 *           description: Унікальний ідентифікатор оголошення
 *           example: 1
 *         title:
 *           type: string
 *           description: Назва оголошення
 *           example: "Продам ноутбук ASUS"
 *         description:
 *           type: string
 *           description: Детальний опис оголошення
 *           example: "Відмінний стан, 16GB RAM"
 *         price:
 *           type: number
 *           description: Ціна в гривнях
 *           example: 18000.50
 *         category:
 *           type: string
 *           enum: [sale, service, job, other]
 *           description: Категорія оголошення
 *           example: "sale"
 *         contactInfo:
 *           type: string
 *           description: Контактна інформація автора
 *           example: "0991234567"
 *         userId:
 *           type: integer
 *           description: ID автора оголошення
 *           example: 1
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Дата створення
 *           example: "2025-01-10T12:00:00.000Z"
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: Дата останнього оновлення
 *           example: "2025-01-10T12:00:00.000Z"
 */

/**
 * @swagger
 * /announcements:
 *   get:
 *     summary: Отримати список оголошень
 *     description: Повертає список всіх оголошень з можливістю пошуку, сортування та пагінації.
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Пошуковий запит за назвою (нечутливий до регістру)
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [newest, oldest]
 *           default: newest
 *         description: Порядок сортування за датою створення
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Номер сторінки для пагінації
 *     responses:
 *       200:
 *         description: Успішне отримання списку
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Announcement'
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     total:
 *                       type: integer
 *                       example: 23
 *                     page:
 *                       type: integer
 *                       example: 1
 *                     totalPages:
 *                       type: integer
 *                       example: 3
 *                     perPage:
 *                       type: integer
 *                       example: 10
 */
router.get('/', getAnnouncementsValidator, getAnnouncements);

/**
 * @swagger
 * /announcements/{id}:
 *   get:
 *     summary: Отримати одне оголошення
 *     description: Повертає повну інформацію про оголошення за його ID.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID оголошення
 *     responses:
 *       200:
 *         description: Успішне отримання оголошення
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Announcement'
 *       404:
 *         description: Оголошення не знайдено
 */
router.get('/:id', idParamValidator, getAnnouncementById);

/**
 * @swagger
 * /announcements:
 *   post:
 *     summary: Створити нове оголошення
 *     description: Валідує дані та створює нове оголошення в базі даних.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - description
 *               - price
 *               - category
 *               - contactInfo
 *             properties:
 *               title:
 *                 type: string
 *                 minLength: 5
 *                 maxLength: 100
 *                 example: "Продам велосипед"
 *               description:
 *                 type: string
 *                 minLength: 10
 *                 example: "Швидкісний велосипед у гарному стані."
 *               price:
 *                 type: number
 *                 minimum: 0.01
 *                 example: 4500.00
 *               category:
 *                 type: string
 *                 enum: [sale, service, job, other]
 *                 example: "sale"
 *               contactInfo:
 *                 type: string
 *                 minLength: 5
 *                 example: "0931112233"
 *     responses:
 *       201:
 *         description: Створено успішно
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Announcement'
 *       400:
 *         description: Помилка валідації вхідних даних
 *       401:
 *         description: Неавторизовано
 */
router.post('/', authenticate, createAnnouncementValidator, createAnnouncement);

/**
 * @swagger
 * /announcements/{id}:
 *   patch:
 *     summary: Частково оновити оголошення
 *     description: Оновлює лише передані поля в оголошенні за його ID. Порожній запит {} не дозволяється.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID оголошення
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 minLength: 5
 *                 maxLength: 100
 *                 example: "Продам велосипед (оновлено)"
 *               description:
 *                 type: string
 *                 minLength: 10
 *               price:
 *                 type: number
 *                 minimum: 0.01
 *               category:
 *                 type: string
 *                 enum: [sale, service, job, other]
 *               contactInfo:
 *                 type: string
 *                 minLength: 5
 *     responses:
 *       200:
 *         description: Оголошення успішно оновлено
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Announcement'
 *       400:
 *         description: Помилка валідації або порожнє тіло запиту
 *       401:
 *         description: Неавторизовано
 *       403:
 *         description: Доступ заборонено (не власник)
 *       404:
 *         description: Оголошення не знайдено
 */
router.patch('/:id', authenticate, updateAnnouncementValidator, updateAnnouncement);

/**
 * @swagger
 * /announcements/{id}:
 *   delete:
 *     summary: Видалити оголошення
 *     description: Видаляє оголошення за його ID.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID оголошення
 *     responses:
 *       204:
 *         description: Успішно видалено, без тіла відповіді
 *       401:
 *         description: Неавторизовано
 *       403:
 *         description: Доступ заборонено (не власник)
 *       404:
 *         description: Оголошення не знайдено
 */
router.delete('/:id', authenticate, idParamValidator, deleteAnnouncement);

export default router;
