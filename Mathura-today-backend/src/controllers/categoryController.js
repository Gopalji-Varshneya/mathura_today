const asyncHandler = require('../middleware/asyncHandler');
const { AppError } = require('../middleware/errorHandler');
const categoryModel = require('../models/categoryModel');

const list = asyncHandler(async (_req, res) => {
  res.json({ categories: await categoryModel.list() });
});

const create = asyncHandler(async (req, res) => {
  const label = req.validatedBody.label;
  const generatedId = label.en
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const id = req.validatedBody.id || generatedId;
  if (!id) throw new AppError(400, 'Provide an id for this category.', 'CATEGORY_ID_REQUIRED');
  const category = await categoryModel.create(id, label);
  res.status(201).json({ category });
});

const remove = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (await categoryModel.hasArticles(id)) {
    throw new AppError(409, 'Cannot delete a category that is used by existing articles.', 'CATEGORY_IN_USE');
  }
  const deleted = await categoryModel.remove(id);
  if (!deleted) {
    throw new AppError(404, 'Category not found.', 'CATEGORY_NOT_FOUND');
  }
  res.status(204).end();
});

module.exports = { list, create, remove };
