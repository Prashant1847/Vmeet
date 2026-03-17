const express = require('express');
const router = express.Router();

const userController = require('../controllers/userController');
const { validateUser, validateUserId } = require('../middleware/validators');

/*
GET /api/users/
*/

router.get('/stats', async (req, res) => {
  try {
    const { stats, totalUsers, verifiedUsers } =
    await userController.getUserStats();

    res.status(200).json({
      success: true,
      data: { //shorthand
        totalUsers,
        verifiedUsers,
        statusBreakdown: stats
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

/*
DELETE /api/users/:id
*/
router.delete('/:id', validateUserId, async (req, res) => {
  try {
    const user = await userController.deleteUser(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'User deleted successfully',
      data: user
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID format'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});


router.get('/:id', validateUserId, async (req, res) => {
  try {
    const user = await userController.getUserById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      data: user
    });

  } catch (error) {

    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID format'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});


router.get('/search/email/:email', async (req, res) => {
  try {

    const user = await userController.searchUserByEmail(req.params.email);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      data: user
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});



module.exports = router;