/**
 * RIZKY PRIVAT - Front-End Portal Pendaftaran
 * Interactive Logic: Form validation, Dropzone upload, Modal status, WhatsApp integration
 */

document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const form = document.getElementById('registrationForm');
  const dropzone = document.getElementById('dropzone');
  const fileInput = document.getElementById('buktiTransfer');
  const filePreview = document.getElementById('filePreview');
  const previewThumb = document.getElementById('previewThumb');
  const previewName = document.getElementById('previewName');
  const previewSize = document.getElementById('previewSize');
  const removeFileBtn = document.getElementById('removeFileBtn');
  const statusModal = document.getElementById('statusModal');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const modalCloseX = document.getElementById('modalCloseX');
  const printReceiptBtn = document.getElementById('printReceiptBtn');
  const copyAccountBtns = document.querySelectorAll('.btn-copy-account');
  const mobileToggle = document.getElementById('mobileToggle');
  const navLinks = document.getElementById('navLinks');
  const toastNotice = document.getElementById('toastNotice');

  // Interactive Package Selection from Top Cards
  const selectPackageBtns = document.querySelectorAll('.btn-select-package');
  const paketLesSelect = document.getElementById('paketLes');
  const tanggalMulaiInput = document.getElementById('tanggalMulai');
  const packagePreviewBox = document.getElementById('packagePreviewBox');
  const previewPackageTitle = document.getElementById('previewPackageTitle');
  const previewPackageDesc = document.getElementById('previewPackageDesc');

  // Set default Tanggal Mulai ke hari ini
  if (tanggalMulaiInput && !tanggalMulaiInput.value) {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    tanggalMulaiInput.value = `${yyyy}-${mm}-${dd}`;
  }

  // Package descriptions & duration metadata (Rp 275.000 - Rp 750.000)
  const packageDetails = {
    'Paket 8 Pertemuan - 1 Bulan': {
      title: 'Program 8 Pertemuan (1 Bulan) — Rp 275.000',
      desc: '2x pertemuan/minggu • 90 menit/sesi • Durasi 1 bulan • Modul latihan eksklusif',
      days: 30,
      sessions: '8 Sesi • Rp 275.000'
    },
    'Paket 8 Pertemuan - 2 Bulan': {
      title: 'Program 8 Pertemuan (2 Bulan) — Rp 400.000',
      desc: 'Total 16 pertemuan (8/bulan) • 90 menit/sesi • Durasi 2 bulan • Lebih hemat',
      days: 60,
      sessions: '16 Sesi • Rp 400.000'
    },
    'Paket 8 Pertemuan - 3 Bulan': {
      title: 'Program 8 Pertemuan (3 Bulan) — Rp 580.000',
      desc: 'Total 24 pertemuan (8/bulan) • 90 menit/sesi • Durasi 3 bulan • Paket hemat triwulan',
      days: 90,
      sessions: '24 Sesi • Rp 580.000'
    },
    'Paket 12 Pertemuan - 1 Bulan': {
      title: 'Program 12 Pertemuan (1 Bulan) — Rp 350.000',
      desc: '3x pertemuan/minggu • 90 menit/sesi • Durasi 1 bulan • Akselerasi nilai & Try Out',
      days: 30,
      sessions: '12 Sesi • Rp 350.000'
    },
    'Paket 12 Pertemuan - 2 Bulan': {
      title: 'Program 12 Pertemuan (2 Bulan) — Rp 550.000',
      desc: 'Total 24 pertemuan (12/bulan) • 90 menit/sesi • Durasi 2 bulan • Persiapan ujian',
      days: 60,
      sessions: '24 Sesi • Rp 550.000'
    },
    'Paket 12 Pertemuan - 3 Bulan': {
      title: 'Program 12 Pertemuan (3 Bulan) — Rp 750.000',
      desc: 'Total 36 pertemuan (12/bulan) • 90 menit/sesi • Durasi 3 bulan • Pendampingan penuh',
      days: 90,
      sessions: '36 Sesi • Rp 750.000'
    }
  };

  function calculateScheduleDates(pkgValue, startDateStr) {
    const meta = packageDetails[pkgValue];
    if (!meta || !startDateStr) return null;

    const start = new Date(startDateStr + 'T00:00:00');
    if (isNaN(start.getTime())) return null;

    const end = new Date(start);
    end.setDate(end.getDate() + meta.days);

    const h7 = new Date(end);
    h7.setDate(h7.getDate() - 7);

    const fmtId = (d) => d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
    const fmtIso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

    return {
      startLabel: fmtId(start),
      endLabel: fmtId(end),
      h7Label: fmtId(h7),
      startIso: fmtIso(start),
      endIso: fmtIso(end),
      sessions: meta.sessions
    };
  }

  // 1. Mobile Menu Toggle
  if (mobileToggle && navLinks) {
    mobileToggle.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });
  }

  // 2. Quick Package Select from showcase cards
  selectPackageBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const pkg = btn.getAttribute('data-package');
      if (paketLesSelect && pkg) {
        paketLesSelect.value = pkg;
        updatePackagePreview(pkg);
        
        // Scroll smoothly to registration form
        const targetSection = document.getElementById('daftar');
        if (targetSection) {
          targetSection.scrollIntoView({ behavior: 'smooth' });
        }
        
        showToast(`Paket "${pkg}" telah dipilih!`);
      }
    });
  });

  // Package & start date change listeners
  if (paketLesSelect) {
    paketLesSelect.addEventListener('change', () => {
      updatePackagePreview(paketLesSelect.value);
    });
  }
  if (tanggalMulaiInput) {
    tanggalMulaiInput.addEventListener('change', () => {
      if (paketLesSelect && paketLesSelect.value) {
        updatePackagePreview(paketLesSelect.value);
      }
    });
  }

  function updatePackagePreview(pkgValue) {
    if (!packagePreviewBox) return;
    if (pkgValue && packageDetails[pkgValue]) {
      packagePreviewBox.style.display = 'flex';
      previewPackageTitle.textContent = packageDetails[pkgValue].title;
      previewPackageDesc.textContent = packageDetails[pkgValue].desc;

      const calc = calculateScheduleDates(pkgValue, tanggalMulaiInput ? tanggalMulaiInput.value : '');
      const sEl = document.getElementById('calcStartDate');
      const eEl = document.getElementById('calcEndDate');
      const hEl = document.getElementById('calcH7Date');
      const iEl = document.getElementById('calcSessionsInfo');
      if (calc) {
        if (sEl) sEl.textContent = calc.startLabel;
        if (eEl) eEl.textContent = calc.endLabel;
        if (hEl) hEl.textContent = calc.h7Label;
        if (iEl) iEl.textContent = calc.sessions;
      }
    } else {
      packagePreviewBox.style.display = 'none';
    }
  }

  // 3. Dropzone File Upload Handling
  let uploadedFile = null;
  let uploadedFileDataUrl = '';

  if (dropzone && fileInput) {
    // Click dropzone to open file picker
    dropzone.addEventListener('click', (e) => {
      // Avoid retriggering if click originated from remove button
      if (e.target.closest('#removeFileBtn')) return;
      fileInput.click();
    });

    // Drag over effects
    ['dragenter', 'dragover'].forEach(eventName => {
      dropzone.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropzone.classList.add('dragover');
      });
    });

    ['dragleave', 'drop'].forEach(eventName => {
      dropzone.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropzone.classList.remove('dragover');
      });
    });

    // Drop handler
    dropzone.addEventListener('drop', (e) => {
      const dt = e.dataTransfer;
      const files = dt.files;
      if (files.length > 0) {
        handleFileSelect(files[0]);
      }
    });

    // File input change handler
    fileInput.addEventListener('change', () => {
      if (fileInput.files.length > 0) {
        handleFileSelect(fileInput.files[0]);
      }
    });
  }

  function handleFileSelect(file) {
    // Validate file type (image or pdf)
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg', 'application/pdf'];
    if (!validTypes.includes(file.type)) {
      showToast('Format file harus berupa JPG, PNG, atau PDF!');
      return;
    }

    // Validate size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      showToast('Ukuran file maksimal adalah 5MB!');
      return;
    }

    uploadedFile = file;

    // Display preview
    previewName.textContent = file.name;
    previewSize.textContent = formatBytes(file.size);

    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const rawDataUrl = e.target.result;
        previewThumb.innerHTML = `<img src="${rawDataUrl}" alt="Bukti Transfer">`;
        // Kompres gambar ringan agar aman disimpan di localStorage dan tampil di SIM Admin
        const img = new Image();
        img.onload = () => {
          const maxW = 720;
          const scale = img.width > maxW ? (maxW / img.width) : 1;
          const c = document.createElement('canvas');
          c.width = Math.round(img.width * scale);
          c.height = Math.round(img.height * scale);
          const cx = c.getContext('2d');
          cx.drawImage(img, 0, 0, c.width, c.height);
          uploadedFileDataUrl = c.toDataURL('image/jpeg', 0.78);
        };
        img.onerror = () => { uploadedFileDataUrl = rawDataUrl; };
        img.src = rawDataUrl;
      };
      reader.readAsDataURL(file);
    } else {
      uploadedFileDataUrl = '';
      // PDF Icon
      previewThumb.innerHTML = `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>`;
    }

    filePreview.style.display = 'flex';
    dropzone.style.display = 'none';

    // Clear error if any
    const uploadGroup = document.getElementById('uploadGroup');
    if (uploadGroup) uploadGroup.classList.remove('has-error');
  }

  // Remove uploaded file
  if (removeFileBtn) {
    removeFileBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      uploadedFile = null;
      uploadedFileDataUrl = '';
      fileInput.value = '';
      filePreview.style.display = 'none';
      dropzone.style.display = 'block';
    });
  }

  function formatBytes(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  // 4. One-Click Copy Bank Account Number
  copyAccountBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const accNumber = btn.getAttribute('data-account');
      if (accNumber) {
        navigator.clipboard.writeText(accNumber).then(() => {
          showToast(`Nomor Rekening ${accNumber} berhasil disalin!`);
        }).catch(() => {
          showToast(`Nomor Rekening: ${accNumber}`);
        });
      }
    });
  });

  // 5. Toast Notification Helper
  let toastTimer;
  function showToast(message) {
    if (!toastNotice) return;
    toastNotice.querySelector('.toast-msg').textContent = message;
    toastNotice.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastNotice.classList.remove('show');
    }, 3500);
  }

  // 6. Form Submission & Validation
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      let isValid = true;
      const nama = document.getElementById('namaSiswa');
      const sekolah = document.getElementById('asalSekolah');
      const whatsapp = document.getElementById('noWhatsapp');
      const mapel = document.getElementById('mataPelajaran');
      const cabang = document.getElementById('cabang');
      const paket = document.getElementById('paketLes');
      const sesi = document.getElementById('sesiJam');
      const uploadGroup = document.getElementById('uploadGroup');

      // Clear existing errors
      document.querySelectorAll('.form-group').forEach(group => group.classList.remove('has-error'));

      // Validate Nama
      if (!nama.value.trim()) {
        setError(nama, 'Silakan masukkan nama lengkap siswa.');
        isValid = false;
      }

      // Validate Sekolah/Kelas
      if (!sekolah.value.trim()) {
        setError(sekolah, 'Silakan masukkan kelas dan asal sekolah.');
        isValid = false;
      }

      // Validate WhatsApp
      const waVal = whatsapp.value.replace(/[^0-9]/g, '');
      if (!waVal || waVal.length < 8) {
        setError(whatsapp, 'Silakan masukkan nomor WhatsApp yang valid (min. 8 digit).');
        isValid = false;
      }

      // Validate Mata Pelajaran
      if (!mapel || !mapel.value) {
        setError(mapel, 'Silakan tentukan mata pelajaran yang ingin di-les-kan.');
        isValid = false;
      }

      // Validate Cabang
      if (!cabang.value) {
        setError(cabang, 'Silakan pilih cabang Rizky Privat.');
        isValid = false;
      }

      // Validate Paket
      if (!paket.value) {
        setError(paket, 'Silakan pilih paket bimbingan les.');
        isValid = false;
      }

      // Validate Sesi Jam
      if (!sesi.value) {
        setError(sesi, 'Silakan tentukan pilihan sesi jam belajar.');
        isValid = false;
      }

      // Validate Bukti Pembayaran
      if (!uploadedFile) {
        if (uploadGroup) uploadGroup.classList.add('has-error');
        isValid = false;
      }

      if (!isValid) {
        showToast('Mohon lengkapi semua data formulir & upload bukti transfer!');
        // Scroll to first error
        const firstError = document.querySelector('.has-error');
        if (firstError) {
          firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return;
      }

      // Show submit button loading state
      const submitBtn = document.getElementById('submitBtn');
      const originalBtnText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = `
        <svg class="animate-spin" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="animation: spin 1s linear infinite;">
          <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-opacity="0.3"></circle>
          <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor"></path>
        </svg>
        <span>Memproses Pendaftaran...</span>
      `;

      // Simulate instantaneous secure server submission
      setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;

        // Generate unique registration ID
        const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
        const randomNum = Math.floor(1000 + Math.random() * 9000);
        const registrationId = `RP-${dateStr}-${randomNum}`;

        const calc = calculateScheduleDates(paket.value, tanggalMulaiInput ? tanggalMulaiInput.value : '');

        // Populate Status Modal data
        populateSuccessModal({
          id: registrationId,
          nama: nama.value.trim(),
          sekolah: sekolah.value.trim(),
          whatsapp: whatsapp.value.trim(),
          mapel: mapel.value,
          cabang: cabang.value,
          paket: paket.value,
          sesi: sesi.value,
          tanggalMulaiLabel: calc ? calc.startLabel : '-',
          tanggalAkhirLabel: calc ? calc.endLabel : '-',
          fileName: uploadedFile ? uploadedFile.name : 'bukti_transfer.jpg'
        });

        // Save registration to localStorage for Admin Back-Office synchronization
        try {
          const newRecord = {
            id: registrationId,
            nama: nama.value.trim(),
            sekolah: sekolah.value.trim(),
            whatsapp: whatsapp.value.trim(),
            mapel: mapel.value,
            cabang: cabang.value,
            paket: paket.value,
            sesi: sesi.value,
            fileName: uploadedFile ? uploadedFile.name : 'bukti_transfer.jpg',
            buktiDataUrl: uploadedFileDataUrl || '',
            createdAt: new Date().toISOString(),
            status: 'Menunggu Validasi',
            tanggalMulai: calc ? calc.startIso : '',
            tanggalAkhir: calc ? calc.endIso : ''
          };
          const existing = JSON.parse(localStorage.getItem('rizky_registrations') || '[]');
          existing.unshift(newRecord);
          localStorage.setItem('rizky_registrations', JSON.stringify(existing));
          if (window.RizkyCloud) {
            window.RizkyCloud.submitRegistration(newRecord);
          }
        } catch (err) {
          console.warn('Could not save to localStorage:', err);
        }

        // Trigger confetti celebration
        triggerConfetti();

        // Open modal
        openModal();
      }, 700);
    });
  }

  function setError(inputElement, message) {
    const group = inputElement.closest('.form-group');
    if (group) {
      group.classList.add('has-error');
      const errEl = group.querySelector('.field-error');
      if (errEl) {
        errEl.innerHTML = `
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
          <span>${message}</span>
        `;
      }
    }
  }

  // Populate data to Status Modal
  function populateSuccessModal(data) {
    document.getElementById('modalRegId').textContent = data.id;
    document.getElementById('modalNama').textContent = data.nama;
    document.getElementById('modalSekolah').textContent = data.sekolah;
    document.getElementById('modalWhatsapp').textContent = data.whatsapp;
    if (document.getElementById('modalMapel')) {
      document.getElementById('modalMapel').textContent = data.mapel;
    }
    document.getElementById('modalCabang').textContent = data.cabang;
    document.getElementById('modalPaket').textContent = data.paket;
    document.getElementById('modalSesi').textContent = data.sesi;
    const periodeEl = document.getElementById('modalJadwalPeriode');
    if (periodeEl) {
      periodeEl.textContent = `${data.tanggalMulaiLabel || '-'} s/d ${data.tanggalAkhirLabel || '-'}`;
    }
    document.getElementById('modalFileStatus').textContent = `✓ ${data.fileName}`;

    // Setup direct WhatsApp admin confirmation link
    const waAdminBtn = document.getElementById('modalWaBtn');
    if (waAdminBtn) {
      const waText = encodeURIComponent(
        `Halo Admin Rizky Privat, saya telah mendaftar les privat secara online dengan data berikut:\n\n` +
        `• No. Registrasi: ${data.id}\n` +
        `• Nama Siswa: ${data.nama}\n` +
        `• Kelas / Asal Sekolah: ${data.sekolah}\n` +
        `• Mata Pelajaran: ${data.mapel}\n` +
        `• Pilihan Cabang: ${data.cabang}\n` +
        `• Paket Les: ${data.paket}\n` +
        `• Sesi Jam Belajar: ${data.sesi}\n` +
        `• Bukti Pembayaran: Telah diunggah di portal\n\n` +
        `Mohon informasi dan konfirmasi tanggal mulai bimbingan belajar. Terima kasih!`
      );
      // Rizky Privat official admin registration WhatsApp (087822805344)
      waAdminBtn.href = `https://wa.me/6287822805344?text=${waText}`;
    }
  }

  // Modal Konsultasi / Tanya Les (Simpan ke Prospek Admin & Buka WA 087822805344)
  window.openConsultModal = function () {
    const m = document.getElementById('consultModal');
    if (m) {
      m.style.display = 'flex';
      m.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  };

  window.closeConsultModal = function () {
    const m = document.getElementById('consultModal');
    if (m) {
      m.classList.remove('active');
      m.style.display = 'none';
      document.body.style.overflow = '';
    }
  };

  window.submitConsultForm = function (e) {
    e.preventDefault();
    const nama = document.getElementById('consultNama').value.trim();
    const wa = document.getElementById('consultWa').value.trim();
    const cabang = document.getElementById('consultCabang').value;
    const note = document.getElementById('consultNote').value.trim() || 'Konsultasi & Tanya Info Les Privat';
    if (!nama || !wa) return;

    try {
      const existing = JSON.parse(localStorage.getItem('rizky_prospects') || '[]');
      const nextNum = String(existing.length + 1).padStart(2, '0');
      const prospectRecord = {
        id: `PRSP-${nextNum}`,
        nama,
        whatsapp: wa,
        cabang,
        kebutuhan: note,
        status: 'Belum Follow-Up'
      };
      existing.unshift(prospectRecord);
      localStorage.setItem('rizky_prospects', JSON.stringify(existing));
      if (window.RizkyCloud) {
        window.RizkyCloud.submitProspect(prospectRecord);
      }
    } catch (err) {
      console.warn('Could not save prospect:', err);
    }

    const msg = encodeURIComponent(
      `Halo Admin Pendaftaran Rizky Privat, saya *${nama}* (${wa}) ingin bertanya/konsultasi mengenai les privat di *${cabang}*:\n\n"${note}"`
    );
    window.closeConsultModal();
    document.getElementById('consultForm').reset();
    showToast('Data tersimpan! Membuka chat WhatsApp Admin...');
    window.open(`https://wa.me/6287822805344?text=${msg}`, '_blank');
  };

  // Modal open & close
  function openModal() {
    if (statusModal) {
      statusModal.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  }

  function closeModal() {
    if (statusModal) {
      statusModal.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
  if (modalCloseX) modalCloseX.addEventListener('click', closeModal);

  // Close modal when clicking outside modal box
  if (statusModal) {
    statusModal.addEventListener('click', (e) => {
      if (e.target === statusModal) {
        closeModal();
      }
    });
  }

  // Print receipt
  if (printReceiptBtn) {
    printReceiptBtn.addEventListener('click', () => {
      window.print();
    });
  }

  // 7. FAQ Accordion Interactivity
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const questionBtn = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');

    if (questionBtn && answer) {
      questionBtn.addEventListener('click', () => {
        const isOpen = item.classList.contains('active');

        // Close all others
        faqItems.forEach(other => {
          other.classList.remove('active');
          const otherAns = other.querySelector('.faq-answer');
          if (otherAns) otherAns.style.maxHeight = null;
        });

        if (!isOpen) {
          item.classList.add('active');
          answer.style.maxHeight = answer.scrollHeight + 30 + 'px';
        }
      });
    }
  });

  // Open first FAQ by default
  if (faqItems.length > 0) {
    const firstAns = faqItems[0].querySelector('.faq-answer');
    faqItems[0].classList.add('active');
    if (firstAns) firstAns.style.maxHeight = firstAns.scrollHeight + 30 + 'px';
  }

  // 8. Confetti Celebration Canvas
  function triggerConfetti() {
    const canvas = document.getElementById('confettiCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const pieces = [];
    const numberOfPieces = 90;
    const colors = ['#FF6600', '#FFA800', '#FF8533', '#10B981', '#0284C7', '#FFD166'];

    for (let i = 0; i < numberOfPieces; i++) {
      pieces.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height - canvas.height,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 9 + 5,
        speedX: Math.random() * 4 - 2,
        speedY: Math.random() * 4 + 3,
        rotation: Math.random() * 360,
        rotationSpeed: Math.random() * 8 - 4
      });
    }

    let animationFrame;
    const startTime = Date.now();

    function render() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      pieces.forEach(p => {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        ctx.restore();

        p.x += p.speedX;
        p.y += p.speedY;
        p.rotation += p.rotationSpeed;

        if (p.y > canvas.height) {
          p.y = -10;
          p.x = Math.random() * canvas.width;
        }
      });

      // Stop after 3.5 seconds
      if (Date.now() - startTime < 3500) {
        animationFrame = requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        cancelAnimationFrame(animationFrame);
      }
    }

    render();
  }

  // Header scroll shadow toggle
  window.addEventListener('scroll', () => {
    const header = document.querySelector('.site-header');
    if (header) {
      if (window.scrollY > 30) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    }
  });
});
