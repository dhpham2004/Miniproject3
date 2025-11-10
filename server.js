const path = require('path');
const fs = require('fs');
const express = require('express');
const multer = require('multer');

const app = express();
const PORT = 3000;

app.use('/static', express.static(path.join(__dirname, 'static')));
app.use(express.urlencoded({ extended: true }));

const uploadDir = path.join(__dirname, 'static', 'uploads');

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
      cb(null, file.originalname);
    }
  }),
  limits: {fileSize: 200 * 1024},
  fileFilter: (req, file, cb) => {
    if (file.mimetype && file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('A valid image is required'));
    }
  }
});

function isBannedUser(first, last) {
  const fullname = `${(first || '').trim()} ${(last || '').trim()}`.toLowerCase();
  return fullname === 'stuart dent' || fullname === 'stu dent';
}

function validCardNumber(num) {
  return /^\d{4}-\d{4}-\d{4}-\d{4}$/.test((num || '').trim());
}

function validCcv(ccv) {
  return /^\d{3,4}$/.test((ccv || '').trim());
}

function cardNotExpired(mm, yy) {
  const m = parseInt(mm, 10);
  const y = parseInt(yy, 10);
  if (!m || !y || m < 1 || m > 12) {
    return false;
  }
  const now = new Date();
  const exp = new Date(y, m);
  return exp > now;
}

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'templates', 'form.html'));
});

app.post('/send', upload.single('senderImage'), (req, res) => {
  const b = req.body;
  const f = req.file;

  const senderOk = b.senderFirst && b.senderLast;
  const fileOk = Boolean(f);
  const recipientOk = b.recipientFirst && b.recipientLast;
  const messageOk = b.message && String(b.message).trim().length >= 10;

  const notify = b.notify || 'none';
  let emailOk = true;
  if (notify === 'email') {
    emailOk = Boolean(b.recipientEmail && b.recipientEmail.trim());
  }

  let phoneOk = true;
  if (notify === 'sms') {
    phoneOk = Boolean(b.recipientPhone && b.recipientPhone.trim());
  }

  const paymentOk =
    b.cardType &&
    validCardNumber(b.cardNumber) &&
    cardNotExpired(b.expMonth, b.expYear) &&
    validCcv(b.ccv) &&
    b.amount && !isNaN(parseFloat(b.amount)) &&
    b.terms === 'on';

  const banned = isBannedUser(b.recipientFirst, b.recipientLast);

  if (!(senderOk && fileOk && recipientOk && messageOk && emailOk && phoneOk && paymentOk) || banned) {
    if (f && f.path) { 
      try { 
        fs.unlinkSync(f.path);
      } catch {}
    }
    return res.status(400).sendFile(path.join(__dirname, 'templates', 'error.html'));
  }

  return res.status(200).sendFile(path.join(__dirname, 'templates', 'success.html'));
});

app.use((err, req, res, next) => {
  res.status(400).sendFile(path.join(__dirname, 'templates', 'error.html'));
});

app.listen(PORT, () => console.log(`Server listening on port: ${PORT}`));
