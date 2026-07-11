import prisma from '../../prisma/client.js';

export const getAnnouncements = async (req, res) => {
  const search = req.query.search || '';
  const sort = req.query.sort || 'newest';
  const page = Number(req.query.page || 1);
  const perPage = 10;
  const skip = (page - 1) * perPage;

  const where = {};
  if (search) {
    where.title = {
      contains: search,
      // SQLite is case-insensitive by default for contains, but we specify it just in case
      // Note: SQLite doesn't natively support mode: 'insensitive' in prisma, but contains works case-insensitively for ASCII.
      // We will just use contains: search.
    };
  }

  const orderBy = {
    createdAt: sort === 'oldest' ? 'asc' : 'desc',
  };

  // Run queries in parallel
  const [data, total] = await Promise.all([
    prisma.announcement.findMany({
      where,
      orderBy,
      skip,
      take: perPage,
    }),
    prisma.announcement.count({ where }),
  ]);

  const totalPages = Math.ceil(total / perPage);

  res.json({
    data,
    pagination: {
      total,
      page,
      totalPages,
      perPage,
    },
  });
};

export const getAnnouncementById = async (req, res) => {
  const id = Number(req.params.id);
  
  const announcement = await prisma.announcement.findUniqueOrThrow({
    where: { id },
  });

  res.json(announcement);
};

export const createAnnouncement = async (req, res) => {
  const { title, description, price, category, contactInfo } = req.body;

  const announcement = await prisma.announcement.create({
    data: {
      title,
      description,
      price: Number(price),
      category,
      contactInfo,
    },
  });

  res.status(201).json(announcement);
};

export const updateAnnouncement = async (req, res) => {
  const id = Number(req.params.id);

  // Prisma update will automatically throw P2025 if the record is not found,
  // which will be handled as 404 by the app error handler.
  const announcement = await prisma.announcement.update({
    where: { id },
    data: req.body,
  });

  res.json(announcement);
};

export const deleteAnnouncement = async (req, res) => {
  const id = Number(req.params.id);

  // Prisma delete will automatically throw P2025 if the record is not found,
  // which will be handled as 404 by the app error handler.
  await prisma.announcement.delete({
    where: { id },
  });

  res.status(204).end();
};
