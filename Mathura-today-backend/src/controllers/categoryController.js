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

module.exports = { list, create };
