import express from 'express';
import { PrismaClient } from '@prisma/client';

const app = express();
const prisma = new PrismaClient();
const PORT = 3000;

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
app.set('view engine', 'ejs');

// GET / - Головна сторінка
app.get('/', async (req, res, next) => {
  try {
    const { search, sort = 'newest', page = 1 } = req.query;
    const perPage = 10;
    const pageNum = Number(page);
    const skip = (pageNum - 1) * perPage;

    const where = {};
    if (search) {
      where.title = {
        contains: search,
      };
    }

    let orderBy = { createdAt: 'desc' };
    if (sort === 'oldest') {
      orderBy = { createdAt: 'asc' };
    }

    const announcements = await prisma.announcement.findMany({
      where,
      orderBy,
      skip,
      take: perPage
    });

    const total = await prisma.announcement.count({ where });
    const totalPages = Math.ceil(total / perPage);

    res.render('index', {
      announcements,
      search: search || '',
      sort,
      currentPage: pageNum,
      totalPages,
      total
    });
  } catch (err) {
    next(err);
  }
});

// GET /announcements - форма створення
app.get('/announcements', (req, res) => {
  res.render('new', {
    errors: {},
    data: null
  });
});

// POST /announcements - створення оголошення
app.post('/announcements', async (req, res, next) => {
  try {
    const { title, description, price, category, contactInfo } = req.body;
    const errors = {};

    if (!title || title.trim().length < 5 || title.trim().length > 100) {
      errors.title = 'Назва має бути від 5 до 100 символів';
    }

    if (!description || description.trim().length < 10) {
      errors.description = 'Опис має бути не менше 10 символів';
    }

    const validCategories = ['sale', 'service', 'job', 'other'];
    if (!validCategories.includes(category)) {
      errors.category = 'Оберіть правильну категорію';
    }

    if (!price || isNaN(price) || Number(price) <= 0) {
      errors.price = 'Ціна має бути додатним числом';
    }

    if (!contactInfo || contactInfo.trim().length < 5) {
      errors.contactInfo = 'Контактна інформація має бути не менше 5 символів';
    }

    if (Object.keys(errors).length > 0) {
      return res.render('new', {
        errors,
        data: req.body
      });
    }

    const announcement = await prisma.announcement.create({
      data: {
        title: title.trim(),
        description: description.trim(),
        price: Number(price),
        category,
        contactInfo: contactInfo.trim()
      }
    });

    res.redirect(`/announcements/${announcement.id}`);
  } catch (err) {
    next(err);
  }
});

// GET /announcements/:id - перегляд оголошення
app.get('/announcements/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(404).render('404');
    }

    const announcement = await prisma.announcement.findUnique({
      where: { id }
    });

    if (!announcement) {
      return res.status(404).render('404');
    }

    res.render('announcement', { announcement });
  } catch (err) {
    next(err);
  }
});

// DELETE /announcements/:id - видалення оголошення
app.delete('/announcements/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).end();
    }

    await prisma.announcement.delete({
      where: { id }
    });

    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

// 404 Handler
app.use((req, res) => {
  res.status(404).render('404');
});

// Error Handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render('error');
});

app.listen(PORT, () => {
  console.log(`Server running: http://localhost:${PORT}`);
});
