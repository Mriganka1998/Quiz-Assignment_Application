const Category = require('../models/Category');

exports.createCategory = async (req, res) => {
    try {
        const category = await Category.create(req.body);
        res.status(201).json(category);
    } catch (err) {
         res.status(500).json({ message: err.message });
    }
};

exports.getCategories = async (req, res) => {
    try {
        // Get list of all categories along with total questions count of those category
        // Requirement: Use MongoDB aggregation Query, Don't use populate or raw JS
        const categories = await Category.aggregate([
            {
                $lookup: {
                    from: "questions",
                    localField: "_id",
                    foreignField: "categories",
                    as: "questions"
                }
            },
            {
                $project: {
                    name: 1,
                    description: 1,
                    createdAt: 1,
                    totalQuestionsCount: { $size: "$questions" }
                }
            }
        ]);
        
        res.json(categories);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
