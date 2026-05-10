const router = require('express').Router();
const tripController = require('../controllers/tripController');
const { authMiddleware } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { createTripRules, updateTripRules } = require('../validators/tripValidators');
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: 'uploads/',
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only image files are allowed'));
  },
});

router.get('/', authMiddleware, tripController.getTrips);
router.get('/stats', authMiddleware, tripController.getTripStats);
router.post('/', authMiddleware, upload.single('coverPhoto'), createTripRules, validate, tripController.createTrip);
router.get('/shared/:token', tripController.getSharedTrip);
router.get('/:id', authMiddleware, tripController.getTrip);
router.put('/:id', authMiddleware, upload.single('coverPhoto'), updateTripRules, validate, tripController.updateTrip);
router.delete('/:id', authMiddleware, tripController.deleteTrip);
router.post('/:id/share', authMiddleware, tripController.toggleShare);

module.exports = router;
