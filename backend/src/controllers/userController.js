const userRepository = require("../repositories/userRepository");

async function getProfile(req, res, next) {
  try {
    const user = await userRepository.findById(req.user.id);
    res.json(user);
  } catch (error) {
    next(error);
  }
}

async function updateProfile(req, res, next) {
  try {
    const { nombre, email } = req.body;
    await userRepository.updateProfile({
      id: req.user.id,
      nombre: nombre || req.user.nombre,
      email: email || req.user.email
    });
    const updated = await userRepository.findById(req.user.id);
    res.json(updated);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getProfile,
  updateProfile
};
