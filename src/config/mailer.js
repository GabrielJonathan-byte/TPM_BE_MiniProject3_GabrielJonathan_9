const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.MAILTRAP_HOST || 'sandbox.smtp.mailtrap.io',
  port: Number(process.env.MAILTRAP_PORT) || 2525,
  auth: {
    user: process.env.MAILTRAP_USER,
    pass: process.env.MAILTRAP_PASS,
  },
});

const sendWelcomeEmail = async (toEmail) => {
  try {
    await transporter.sendMail({
      from: '"PT Kreativa Inovasi" <no-reply@kreativainovasi.test>',
      to: toEmail,
      subject: 'Selamat Datang di Aplikasi!',
      html: `
        <h2>Halo!</h2>
        <p>Registrasi akun Anda dengan email <b>${toEmail}</b> telah berhasil.</p>
        <p>Silakan login untuk mulai mengelola data buku Anda.</p>
      `,
    });
    console.log(`Welcome email terkirim ke ${toEmail}`);
  } catch (error) {
    console.error('Gagal mengirim welcome email (aplikasi tetap berjalan):', error.message);
  }
};

module.exports = { sendWelcomeEmail };