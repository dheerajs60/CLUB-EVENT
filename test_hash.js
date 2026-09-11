import bcrypt from 'bcrypt';
async function test() {
  const hash = '$2b$10$VUmN1PjNLDuyGbx1u2Lx7OcMrO/V.MfiNUTQwSzjN2XUuc4UD8nhC';
  console.log(await bcrypt.compare('password123', hash));
}
test();
