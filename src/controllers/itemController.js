const fs = require('fs');
const path = require('path');
const prisma = require('../utils/prismaClient');

const deleteFileIfExists = (filePath) => {
  if (!filePath) return;
  const fullPath = path.resolve(filePath);
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
};

const getAllItems = async (req, res, next) => {
  try {
    const items = await prisma.item.findMany({
      include: {
        category: true,
        user: { select: { id: true, email: true } },
      },
      orderBy: { id: 'asc' },
    });
    res.status(200).json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
};

const getItemById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const item = await prisma.item.findUnique({
      where: { id },
      include: {
        category: true,
        user: { select: { id: true, email: true } },
      },
    });

    if (!item) {
      return res.status(404).json({ success: false, message: 'Item tidak ditemukan.' });
    }

    res.status(200).json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

const createItem = async (req, res, next) => {
  const uploadedPath = req.file ? req.file.path.replace(/\\/g, '/') : null;
  try {
    const { judul, mulai, target, rangeHari, categoryId, pesanStatus } = req.body;

    const newItem = await prisma.item.create({
      data: {
        judul,
        mulai,
        target,
        rangeHari: Number(rangeHari),
        pesanStatus: pesanStatus || '',
        imageUrl: uploadedPath,
        categoryId: Number(categoryId),
        userId: req.user.userId,
      },
      include: { category: true },
    });

    res.status(201).json({ success: true, data: newItem });
  } catch (error) {
    // Cleanup file baru jika query DB gagal
    deleteFileIfExists(uploadedPath);
    next(error);
  }
};

const updateItem = async (req, res, next) => {
  const uploadedPath = req.file ? req.file.path.replace(/\\/g, '/') : null;
  try {
    const id = Number(req.params.id);
    const existingItem = await prisma.item.findUnique({ where: { id } });

    if (!existingItem) {
      deleteFileIfExists(uploadedPath);
      return res.status(404).json({ success: false, message: 'Item tidak ditemukan.' });
    }

    // Validasi Ownership
    if (existingItem.userId !== req.user.userId) {
      deleteFileIfExists(uploadedPath);
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Anda tidak memiliki izin untuk mengubah item ini.',
      });
    }

    const { judul, mulai, target, rangeHari, sudahSelesai, pesanStatus, categoryId } = req.body;

    const updatedData = {
      ...(judul !== undefined && { judul }),
      ...(mulai !== undefined && { mulai }),
      ...(target !== undefined && { target }),
      ...(rangeHari !== undefined && { rangeHari: Number(rangeHari) }),
      ...(sudahSelesai !== undefined && {
        sudahSelesai: sudahSelesai === true || sudahSelesai === 'true',
      }),
      ...(pesanStatus !== undefined && { pesanStatus }),
      ...(categoryId !== undefined && { categoryId: Number(categoryId) }),
      ...(uploadedPath && { imageUrl: uploadedPath }),
    };

    const updatedItem = await prisma.item.update({
      where: { id },
      data: updatedData,
      include: { category: true },
    });

    // Hapus file gambar lama jika ada gambar baru
    if (uploadedPath && existingItem.imageUrl) {
      deleteFileIfExists(existingItem.imageUrl);
    }

    res.status(200).json({ success: true, data: updatedItem });
  } catch (error) {
    deleteFileIfExists(uploadedPath);
    next(error);
  }
};

const deleteItem = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existingItem = await prisma.item.findUnique({ where: { id } });

    if (!existingItem) {
      return res.status(404).json({ success: false, message: 'Item tidak ditemukan.' });
    }

    // Validasi Ownership
    if (existingItem.userId !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Anda tidak memiliki izin untuk menghapus item ini.',
      });
    }

    await prisma.item.delete({ where: { id } });

    // Hapus file gambar jika item memiliki gambar
    deleteFileIfExists(existingItem.imageUrl);

    res.status(200).json({ success: true, message: 'Item berhasil dihapus.' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllItems,
  getItemById,
  createItem,
  updateItem,
  deleteItem,
};
