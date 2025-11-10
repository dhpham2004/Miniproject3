(function () {
  const form = document.getElementById('pay-form');
  if (!form) {
    return;
  }

  const imgInput = document.getElementById('senderImage');
  const preview = document.getElementById('imgPreview');

  if (imgInput && preview) {
    imgInput.addEventListener('change', () => {
      preview.textContent = '';
      const f = imgInput.files && imgInput.files[0];
      if (!f) {
        return;
      }
      if (!f.type || !f.type.startsWith('image/')) {
        alert('A valid image is required');
        imgInput.value = '';
        return;
      }
      if (f.size > 200 * 1024) {
        alert('The image file cannot be larger than 200kb');
        imgInput.value = '';
        return;
      }
      const reader = new FileReader();
      reader.onload = e => { preview.innerHTML = `<img src="${e.target.result}" alt="">`; };
      reader.readAsDataURL(f);
    });
  }

  const email = document.getElementById('recipientEmail');
  const phone = document.getElementById('recipientPhone');
  function toggleNotify() {
    const val = document.querySelector('input[name="notify"]:checked')?.value || 'none';
    if (email) {
      email.required = (val === 'email');
    }
    if (phone) {
      phone.required = (val === 'sms');
    }
  }
  document.querySelectorAll('input[name="notify"]').forEach(r => r.addEventListener('change', toggleNotify));
  toggleNotify();

  function notExpired(mm, yy) {
    const m = parseInt(mm, 10);
    const y = parseInt(yy, 10);
    if (!m || !y || m < 1 || m > 12) {
      return false;
    }
    const now = new Date();
    const exp = new Date(y, m);
    return exp > now;
  }

  form.addEventListener('submit', (e) => {
    const msg = document.getElementById('message')?.value.trim() || '';
    if (msg.length < 10) { alert('A message is required and must be at least 10 characters long'); e.preventDefault(); return; }

    const mm = document.getElementById('expMonth')?.value;
    const yy = document.getElementById('expYear')?.value;
    if (!notExpired(mm, yy)) { alert('The card must not be expired'); e.preventDefault(); return; }
  });
})();
