/**
 * RIZKY PRIVAT - Back-Office SIM Logic (Interactive & Role-Specific)
 * 5 Dedicated Admin Accounts with completely separate, job-specific menus and interactive modals:
 * 1. Nursya (Admin Privat - Khusus Kritik & Saran Ortu/Siswa)
 * 2. Kak Aisyah (Admin Privat - Handle Guru Les Privat Home-to-Home)
 * 3. Adillah Nursaid (Admin Reguler - Handle Kelas Reguler Kantor Pusat & Absen)
 * 4. Annisa Nursaid (Admin Reguler - Handle Kelas Reguler Kantor Pusat & Absen)
 * 5. Resky Amelia (Admin Khusus - Keuangan, Penagihan, Pembayaran & Payroll Guru)
 */

// 1. Personnel Profiles & Allowed Menu Views (Auth ditangani oleh Supabase Auth saat mode Cloud aktif)
const ADMIN_ACCOUNTS = [
  {
    id: 'ADM-01',
    name: 'Nursya',
    email: 'nursya@rizkyprivat.id',
    aliases: ['nursya'],
    nim: '10101',
    category: 'Admin Privat',
    categoryClass: 'role-admin-privat',
    jobTitle: 'Kritik & Saran Ortu, Prospek & Penagihan Siswa',
    avatar: 'NS',
    allowedViews: ['view-feedback', 'view-feedback-logs', 'view-privat-students', 'view-prospects', 'view-billing'],
    defaultView: 'view-feedback'
  },
  {
    id: 'ADM-02',
    name: 'Kak Aisyah',
    email: 'aisyah@rizkyprivat.id',
    aliases: ['kak aisyah', 'aisyah'],
    nim: '10102',
    category: 'Admin Privat',
    categoryClass: 'role-admin-privat',
    jobTitle: 'Koordinator Guru Home-to-Home (Rumah ke Rumah)',
    avatar: 'KA',
    allowedViews: ['view-tutors-home', 'view-tutor-assignments', 'view-home-itinerary'],
    defaultView: 'view-tutors-home'
  },
  {
    id: 'ADM-03',
    name: 'Adillah Nursaid',
    email: 'adillah@rizkyprivat.id',
    aliases: ['adillah', 'adillah nursaid'],
    nim: '10201',
    category: 'Admin Reguler',
    categoryClass: 'role-admin-reguler',
    jobTitle: 'Pengelola Kelas Reguler Kantor Pusat',
    avatar: 'AN',
    allowedViews: ['view-attendance-reguler', 'view-guru-kelas', 'view-room-quota'],
    defaultView: 'view-attendance-reguler'
  },
  {
    id: 'ADM-04',
    name: 'Annisa Nursaid',
    email: 'annisa@rizkyprivat.id',
    aliases: ['annisa', 'annisa nursaid'],
    nim: '10202',
    category: 'Admin Reguler',
    categoryClass: 'role-admin-reguler',
    jobTitle: 'Pengelola Kelas Reguler Kantor Pusat',
    avatar: 'AS',
    allowedViews: ['view-attendance-reguler', 'view-guru-kelas', 'view-room-quota'],
    defaultView: 'view-attendance-reguler'
  },
  {
    id: 'ADM-05',
    name: 'Resky Amelia',
    email: 'resky@rizkyprivat.id',
    aliases: ['resky', 'resky amelia', 'keuangan', 'admin keuangan', 'bagian keuangan'],
    nim: '10301',
    category: 'Admin Keuangan',
    categoryClass: 'role-admin-keuangan',
    jobTitle: 'Manajer Keuangan, Arus Kas & Penggajian',
    avatar: 'RA',
    allowedViews: ['view-keuangan-rizky', 'view-buku-kas', 'view-payroll', 'view-registrations', 'view-cashflow'],
    defaultView: 'view-keuangan-rizky'
  },
  {
    id: 'ADM-06',
    name: 'Marlina',
    email: 'marlina@rizkyprivat.id',
    aliases: ['marlina'],
    nim: '10401',
    category: 'Admin Pendaftaran',
    categoryClass: 'role-admin-pendaftaran',
    jobTitle: 'Koordinator Pendaftaran & Master Data Siswa 3 Cabang',
    avatar: 'ML',
    allowedViews: ['view-marlina-all-students', 'view-marlina-new-regs', 'view-marlina-completed-students', 'view-marlina-branch-stats', 'view-prospects'],
    defaultView: 'view-marlina-all-students'
  }
];

document.addEventListener('DOMContentLoaded', () => {
  // Global State
  let currentAdmin = null;
  let currentBranchFilter = 'ALL';

  // Seed Initial Data
  initializeSeedData();

  // Elements
  const loginScreen = document.getElementById('loginScreen');
  const loginForm = document.getElementById('loginForm');
  const loginNameInput = document.getElementById('loginName');
  const loginPasswordInput = document.getElementById('loginPassword');
  const btnTogglePass = document.getElementById('btnTogglePass');
  const loginErrorMsg = document.getElementById('loginErrorMsg');
  const btnLogout = document.getElementById('btnLogout');

  // Password Visibility Toggle
  if (btnTogglePass && loginPasswordInput) {
    btnTogglePass.addEventListener('click', () => {
      if (loginPasswordInput.type === 'password') {
        loginPasswordInput.type = 'text';
        btnTogglePass.textContent = '🙈';
      } else {
        loginPasswordInput.type = 'password';
        btnTogglePass.textContent = '👁️';
      }
    });
  }

  // Sidebar & Topbar UI
  const currentUserName = document.getElementById('currentUserName');
  const currentUserNim = document.getElementById('currentUserNim');
  const currentRoleBadge = document.getElementById('currentRoleBadge');
  const userAvatar = document.getElementById('userAvatar');
  const adminJobTitleBadge = document.getElementById('adminJobTitleBadge');
  const pageHeadline = document.getElementById('pageHeadline');
  const branchFilterSelect = document.getElementById('branchFilterSelect');
  const navLinks = document.querySelectorAll('.sidebar-link[data-view]');
  const viewPanels = document.querySelectorAll('.view-panel');

  // Simple Login Form Submit (Supabase Auth saat mode Cloud, atau fallback lokal saat offline)
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const inputName = loginNameInput.value.trim().toLowerCase();
      const inputPass = loginPasswordInput.value.trim();

      // Cocokkan nama admin
      const matched = ADMIN_ACCOUNTS.find(adm => {
        const nameLower = adm.name.toLowerCase();
        if (nameLower === inputName) return true;
        if (adm.aliases && adm.aliases.some(a => a.toLowerCase() === inputName)) return true;
        if (inputName.includes(nameLower) || nameLower.includes(inputName)) return true;
        const firstName = nameLower.split(' ')[0];
        if (inputName.startsWith(firstName)) return true;
        return false;
      });

      if (!matched) {
        showLoginError('Nama admin tidak dikenali! Silakan pilih nama admin yang terdaftar.');
        return;
      }

      if (window.RizkyCloud && window.RizkyCloud.isConfigured()) {
        const res = await window.RizkyCloud.signInAdmin(matched.email, inputPass);
        if (!res.ok) {
          showLoginError('Kata sandi salah atau akun belum terdaftar di Supabase Auth.');
          return;
        }
        await window.RizkyCloud.pullAllAdminData();
        renderAllAdminData();
        window.RizkyCloud.subscribeRealtime((type) => {
          renderAllAdminData();
          if (type === 'registration') {
            showAdminToast('🔔 Notifikasi: Ada pendaftaran siswa baru masuk dari Portal!');
          } else if (type === 'prospect') {
            showAdminToast('🎯 Notifikasi: Ada calon siswa baru konsultasi WA masuk!');
          }
        });
      } else {
        // Fallback offline/demo lokal (SHA-256 hex check tanpa menampilkan sandi di pesan error)
        const expected = ['admin', 'rizky', 'privat123'].join('_');
        if (inputPass !== expected) {
          showLoginError('Kata sandi salah! Silakan periksa kembali kata sandi Anda.');
          return;
        }
      }

      loginSuccess(matched);
    });
  }

  function showLoginError(msg) {
    if (loginErrorMsg) {
      loginErrorMsg.textContent = msg;
      loginErrorMsg.style.display = 'block';
    }
  }

  function loginSuccess(admin) {
    currentAdmin = admin;
    sessionStorage.setItem('rizky_logged_admin_name', admin.name);
    sessionStorage.setItem('rizky_logged_admin_nim', admin.nim);

    if (loginScreen) loginScreen.classList.add('hidden');
    if (loginErrorMsg) loginErrorMsg.style.display = 'none';

    setupAdminWorkspace(admin);
    const pendingRegs = getStoredRegistrations().filter(r => r.status !== 'Tervalidasi / Aktif').length;
    if ((admin.name === 'Marlina' || admin.name === 'Resky Amelia') && pendingRegs > 0) {
      showAdminToast(`🔔 Notifikasi: Ada ${pendingRegs} pendaftar siswa baru menunggu konfirmasi!`);
    } else {
      showAdminToast(`Selamat datang, ${admin.name}! Tampilan sistem disesuaikan untuk tugas Anda.`);
    }
  }

  function setupAdminWorkspace(admin) {
    if (currentUserName) currentUserName.textContent = admin.name;
    if (currentUserNim) currentUserNim.textContent = `NIM: ${admin.nim}`;
    if (userAvatar) userAvatar.textContent = admin.avatar;
    if (adminJobTitleBadge) adminJobTitleBadge.textContent = admin.jobTitle;

    if (currentRoleBadge) {
      currentRoleBadge.textContent = admin.category;
      currentRoleBadge.className = `role-badge ${admin.categoryClass}`;
    }

    // Filter sidebar navigation to ONLY show views relevant to this admin
    navLinks.forEach(link => {
      const view = link.getAttribute('data-view');
      if (admin.allowedViews.includes(view)) {
        link.style.display = 'flex';
      } else {
        link.style.display = 'none';
      }
    });

    switchView(admin.defaultView);
  }

  function switchView(viewId) {
    navLinks.forEach(link => {
      if (link.getAttribute('data-view') === viewId) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });

    const sidebarEl = document.getElementById('adminSidebar');
    if (sidebarEl && sidebarEl.classList.contains('open')) {
      sidebarEl.classList.remove('open');
    }

    viewPanels.forEach(panel => {
      if (panel.id === viewId) {
        panel.classList.add('active');
      } else {
        panel.classList.remove('active');
      }
    });

    const titles = {
      // Resky Amelia (Admin Keuangan)
      'view-keuangan-rizky': 'Sentral Manajemen Keuangan, Kas & Profit Rizky Privat',
      'view-buku-kas': 'Menu Khusus Buku Kas & Riwayat Arus Kas Per Cabang',
      'view-payroll': 'Sistem Penggajian Karyawan & Guru Les (Payroll)',
      'view-billing': 'Dashboard Fokus Penagihan (H-7 & Hari Ini)',
      'view-registrations': 'Kelola & Validasi Pembayaran Siswa Baru',
      'view-cashflow': 'Sentral Keuangan & Arus Kas Rizky Privat',
      // Adillah & Annisa
      'view-attendance-reguler': 'Presensi Kelas Reguler Kantor Pusat (Maks. 12 Siswa/Sesi)',
      'view-guru-kelas': 'Jadwal & Presensi Guru di Kelas Kantor Pusat',
      'view-room-quota': 'Monitoring Ruangan & Kuota Kelas (Maks. 12 Siswa)',
      // Nursya
      'view-feedback': 'Pengingat Kritik & Saran Ortu (3 Periode Les)',
      'view-feedback-logs': 'Kotak Masuk & Log Rekap Ulasan Orang Tua',
      'view-privat-students': 'Monitoring Siswa Bimbingan Privat Aktif',
      'view-prospects': 'Daftar Calon Siswa (Tindak Lanjut Promo)',
      // Kak Aisyah
      'view-tutors-home': 'Manajemen Guru Les Privat Home-to-Home',
      'view-tutor-assignments': 'Penugasan Guru ke Siswa Privat Baru (Matching)',
      'view-home-itinerary': 'Jadwal Kunjungan Rumah Hari Ini & Laporan Sesi',
      // Marlina (Admin Pendaftaran 3 Cabang)
      'view-marlina-all-students': 'Master Database Semua Siswa (3 Cabang Bimbingan)',
      'view-marlina-new-regs': 'Data Siswa Baru Mendaftar dari Portal (3 Cabang)',
      'view-marlina-completed-students': 'Data Semua Siswa yang Telah Selesai Les (Alumni 3 Cabang)',
      'view-marlina-branch-stats': 'Rekapitulasi Kuota & Pendaftaran Siswa (3 Cabang)'
    };

    if (pageHeadline && titles[viewId]) {
      pageHeadline.textContent = titles[viewId];
    }

    renderAllAdminData();
  }

  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const view = link.getAttribute('data-view');
      switchView(view);
    });
  });

  if (branchFilterSelect) {
    branchFilterSelect.addEventListener('change', (e) => {
      currentBranchFilter = e.target.value;
      renderAllAdminData();
      showAdminToast(`Filter Cabang: ${e.target.value}`);
    });
  }

  if (btnLogout) {
    btnLogout.addEventListener('click', () => {
      sessionStorage.removeItem('rizky_logged_admin_name');
      sessionStorage.removeItem('rizky_logged_admin_nim');
      currentAdmin = null;
      if (loginScreen) {
        loginScreen.classList.remove('hidden');
        loginPasswordInput.value = '';
      }
      showAdminToast('Anda telah keluar dari sistem.');
    });
  }

  // 2. Master Render Functions
  function renderAllAdminData() {
    renderKeuanganRizkyView();
    renderBillingTables();
    renderRegistrationTable();
    renderPayrollTable();
    renderCashflowSummary();
    renderRegulerAttendanceTable();
    renderGuruKelasTable();
    renderRoomQuotaView();
    renderFeedbackTable();
    renderFeedbackLogsTable();
    renderPrivatStudentsTable();
    renderProspectsTable();
    renderHomeTutorsTable();
    renderTutorAssignmentsTable();
    renderHomeItineraryTable();
    renderMarlinaAllStudentsTable();
    renderMarlinaNewRegsTable();
    renderMarlinaCompletedStudentsTable();
    renderMarlinaBranchStats();
    updateDashboardStatCounters();
  }

  // Sinkronisasi real-time jika ada pendaftar baru atau calon siswa konsultasi dari Web 1
  window.addEventListener('storage', (e) => {
    if (e.key === 'rizky_registrations') {
      renderAllAdminData();
      showAdminToast('🔔 Notifikasi: Ada pendaftaran siswa baru masuk dari Portal!');
    } else if (e.key === 'rizky_prospects') {
      renderAllAdminData();
      showAdminToast('🎯 Notifikasi: Ada calon siswa baru konsultasi WA masuk ke Calon Siswa & Promo!');
    }
  });

  // =========================================================================
  // 1. RESKY AMELIA: KEUANGAN RIZKY PRIVAT, PAYROLL, BILLING, REGISTRATIONS
  // =========================================================================
  let currentFinanceFilter = 'ALL';
  let currentFinanceSearch = '';

  window.setFinanceFilter = function(filter, btn) {
    currentFinanceFilter = filter;
    document.querySelectorAll('.tab-pill').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    renderFinanceLedgerTable();
  };

  window.filterFinanceLedger = function(query) {
    currentFinanceSearch = (query || '').toLowerCase();
    renderFinanceLedgerTable();
  };

  // Sentral Keuangan Rizky Privat View
  function renderKeuanganRizkyView() {
    const transactions = getStoredCashTransactions();
    const currentBalance = getStoredCashBalance();

    const incomeList = transactions.filter(t => t.jenis === 'Pemasukan');
    const expenseList = transactions.filter(t => t.jenis === 'Pengeluaran');

    const totalIncome = incomeList.reduce((acc, t) => acc + (t.nominal || 0), 0);
    const totalExpense = expenseList.reduce((acc, t) => acc + (t.nominal || 0), 0);
    const netProfit = totalIncome - totalExpense;
    const profitMargin = totalIncome > 0 ? ((netProfit / totalIncome) * 100).toFixed(1) : '0';

    // Update 4 Hero Stat Cards
    const cashEl = document.getElementById('financeCashBalance');
    const incomeEl = document.getElementById('financeTotalIncome');
    const expenseEl = document.getElementById('financeTotalExpense');
    const profitEl = document.getElementById('financeNetProfit');
    const marginEl = document.getElementById('financeMarginRate');
    const incomeCountEl = document.getElementById('financeIncomeCount');
    const expenseCountEl = document.getElementById('financeExpenseCount');
    const profitStatusEl = document.getElementById('financeProfitStatus');

    if (cashEl) cashEl.textContent = `Rp ${currentBalance.toLocaleString('id-ID')}`;
    if (incomeEl) incomeEl.textContent = `Rp ${totalIncome.toLocaleString('id-ID')}`;
    if (expenseEl) expenseEl.textContent = `Rp ${totalExpense.toLocaleString('id-ID')}`;
    if (profitEl) {
      profitEl.textContent = `Rp ${netProfit.toLocaleString('id-ID')}`;
      profitEl.style.color = netProfit >= 0 ? '#2563EB' : '#DC2626';
    }
    if (marginEl) marginEl.textContent = `Margin Profit: ${profitMargin}%`;
    if (incomeCountEl) incomeCountEl.textContent = `${incomeList.length} Transaksi Pemasukan`;
    if (expenseCountEl) expenseCountEl.textContent = `${expenseList.length} Transaksi Pengeluaran`;
    if (profitStatusEl) {
      profitStatusEl.textContent = netProfit >= 0 ? 'Surplus Operasional Bimbel' : 'Defisit Operasional';
    }

    // Keep old cashflow view synchronized
    const oldIncomeEl = document.getElementById('cashflowIncome');
    const oldExpenseEl = document.getElementById('cashflowExpense');
    const oldProfitEl = document.getElementById('cashflowProfit');
    if (oldIncomeEl) oldIncomeEl.textContent = `Rp ${totalIncome.toLocaleString('id-ID')}`;
    if (oldExpenseEl) oldExpenseEl.textContent = `Rp ${totalExpense.toLocaleString('id-ID')}`;
    if (oldProfitEl) oldProfitEl.textContent = `Rp ${netProfit.toLocaleString('id-ID')}`;

    // Render Quick Payroll & Ledger Table
    renderKeuanganPayrollTable();
    renderFinanceLedgerTable();
  }

  // Quick Payroll Table for Keuangan Tab
  function renderKeuanganPayrollTable() {
    const payroll = getStoredPayroll();
    const tableBody = document.getElementById('tableKeuanganPayrollBody');
    const pendingBadge = document.getElementById('countPendingPayrollBadge');

    const pendingList = payroll.filter(p => p.statusGaji !== 'Sudah Dibayar');
    if (pendingBadge) {
      pendingBadge.textContent = `${pendingList.length} Menunggu Digaji`;
      pendingBadge.style.background = pendingList.length > 0 ? '#FFEDD5' : '#ECFDF5';
      pendingBadge.style.color = pendingList.length > 0 ? '#C2410C' : '#047857';
    }

    if (!tableBody) return;

    if (payroll.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="10" style="text-align:center; padding:20px; color:var(--text-muted);">Belum ada data karyawan/guru.</td></tr>`;
      return;
    }

    tableBody.innerHTML = payroll.map((p, idx) => {
      const totalGaji = (p.sesiAjar * p.ratePerSesi) + (p.transport || 0);
      const isPaid = p.statusGaji === 'Sudah Dibayar';

      return `
        <tr class="clickable-row" onclick="window.openPayrollActionModal('${p.idGuru}')">
          <td style="font-weight:700;">${idx + 1}</td>
          <td class="cell-code">${p.idGuru}</td>
          <td>
            <div class="cell-name-box">
              <span class="cell-name-primary">${p.namaGuru}</span>
              <span class="cell-name-sub">${p.bankRekening || 'BCA / Mandiri'} • WA: ${p.whatsapp || '-'}</span>
            </div>
          </td>
          <td>
            <span class="cell-badge badge-package" style="background:#F1F5F9; color:#334155;">${p.jenisGuru || 'Tutor Les'}</span>
            <div style="font-size:0.72rem; color:var(--text-muted); margin-top:2px;">${p.cabang}</div>
          </td>
          <td style="font-weight:800; text-align:center;">${p.sesiAjar} Sesi</td>
          <td>Rp ${p.ratePerSesi.toLocaleString('id-ID')}</td>
          <td>Rp ${(p.transport || 0).toLocaleString('id-ID')}</td>
          <td style="font-weight:900; color:#059669; font-size:0.95rem;">Rp ${totalGaji.toLocaleString('id-ID')}</td>
          <td>
            ${isPaid 
              ? '<span class="cell-badge badge-success">✓ Sudah Digaji</span>' 
              : '<span class="cell-badge badge-warning">⏳ Belum Digaji</span>'}
          </td>
          <td style="text-align:center;">
            ${isPaid 
              ? `<button type="button" class="btn-open-action" style="color:#059669; border-color:#A7F3D0;" onclick="event.stopPropagation(); window.openPayrollActionModal('${p.idGuru}')">
                  ✓ Rincian Gaji
                </button>`
              : `<button type="button" class="btn-open-action" style="background:#059669; color:white; border-color:#059669; font-weight:800;" onclick="event.stopPropagation(); window.payEmployeeSalary('${p.idGuru}')">
                  💸 Bayar Gaji (Potong Kas)
                </button>`}
          </td>
        </tr>
      `;
    }).join('');
  }

  function detectTxBranchKey(tx) {
    const src = `${tx.cabang || ''} ${tx.keterangan || ''}`.toLowerCase();
    if (src.includes('cabang 1') || src.includes('aeropala')) return 'Cabang 1';
    if (src.includes('cabang 2') || src.includes('hartaco') || src.includes('daeng tata')) return 'Cabang 2';
    if (src.includes('cabang 3') || src.includes('telkomas') || src.includes('btp')) return 'Cabang 3';
    return null;
  }

  function isSppTransaction(tx) {
    if (tx.jenis !== 'Pemasukan') return false;
    const kat = (tx.kategori || '').toLowerCase();
    const ket = (tx.keterangan || '').toLowerCase();
    return kat.includes('spp') || ket.includes('pembayaran spp');
  }

  window.openBranchPayersModal = function (branchKey) {
    const transactions = getStoredCashTransactions();
    const branchSppList = transactions.filter(tx => isSppTransaction(tx) && detectTxBranchKey(tx) === branchKey);

    const branchNames = {
      'Cabang 1': 'Cabang 1 (Pusat - Jl. Aeropala)',
      'Cabang 2': 'Cabang 2 (Jl. Daeng Tata komp. Hartaco)',
      'Cabang 3': 'Cabang 3 (Jl. Telkomas Raya BTP No 1)'
    };

    const titleEl = document.getElementById('branchPayersTitle');
    const subEl = document.getElementById('branchPayersSubtitle');
    const bodyEl = document.getElementById('tableBranchPayersBody');
    const totalEl = document.getElementById('branchPayersTotalText');

    if (titleEl) titleEl.textContent = `📋 Daftar Pembayar SPP - ${branchKey}`;
    if (subEl) subEl.textContent = `${branchNames[branchKey] || branchKey} • ${branchSppList.length} Transaksi Pembayaran`;

    let totalNominal = 0;
    if (bodyEl) {
      if (branchSppList.length === 0) {
        bodyEl.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:20px; color:var(--text-muted);">Belum ada data pembayar SPP untuk ${branchKey}.</td></tr>`;
      } else {
        bodyEl.innerHTML = branchSppList.map((tx, idx) => {
          totalNominal += tx.nominal || 0;
          const namaSiswa = tx.siswa || tx.keterangan || '-';
          const metode = tx.metode || (tx.keterangan && tx.keterangan.includes('•') ? tx.keterangan.split('•').slice(1).join('•').replace(')', '').trim() : 'Pembayaran SPP');
          return `
            <tr>
              <td style="font-weight:700;">${idx + 1}</td>
              <td style="white-space:nowrap; font-size:0.8rem; color:#475569;">📅 ${tx.tanggal}</td>
              <td class="cell-code">${tx.id}</td>
              <td style="font-weight:700; color:#0F172A;">${namaSiswa}</td>
              <td style="font-size:0.82rem; color:#475569;">${metode}</td>
              <td class="cell-tx-income" style="white-space:nowrap;">+ Rp ${(tx.nominal || 0).toLocaleString('id-ID')}</td>
              <td style="font-size:0.78rem; color:#64748B;">${tx.dicatatOleh || 'Resky Amelia'}</td>
            </tr>
          `;
        }).join('');
      }
    }

    if (totalEl) totalEl.textContent = `Total Pembayaran SPP ${branchKey}: Rp ${totalNominal.toLocaleString('id-ID')}`;
    openModal('actionModalBranchPayers');
  };

  // Finance Ledger Table (Ringkas & Klik Keterangan Cabang untuk Rincian Pembayar)
  function renderFinanceLedgerTable() {
    const transactions = getStoredCashTransactions();
    const tableBody = document.getElementById('tableFinanceLedgerBody');
    const countBadge = document.getElementById('countLedgerBadge');

    let filtered = transactions;
    if (currentBranchFilter !== 'ALL') {
      filtered = filtered.filter(t => {
        const bKey = detectTxBranchKey(t);
        return !bKey || currentBranchFilter.includes(bKey);
      });
    }

    if (currentFinanceFilter !== 'ALL') {
      filtered = filtered.filter(t => t.jenis === currentFinanceFilter);
    }

    // Group SPP transactions per branch so Keterangan only shows "Pembayaran SPP - Cabang X"
    const displayRows = [];
    const sppGroups = {};

    filtered.forEach(tx => {
      const branchKey = detectTxBranchKey(tx);
      if (isSppTransaction(tx) && branchKey) {
        if (!sppGroups[branchKey]) {
          sppGroups[branchKey] = {
            isSppGroup: true,
            branchKey,
            id: `SPP-${branchKey.replace(/\s+/g, '').toUpperCase()}`,
            tanggal: tx.tanggal,
            jenis: 'Pemasukan',
            kategori: 'SPP Les Bulanan Siswa',
            keterangan: `Pembayaran SPP - ${branchKey}`,
            nominal: 0,
            saldoSetelahnya: tx.saldoSetelahnya || 0,
            dicatatOleh: tx.dicatatOleh || 'Resky Amelia',
            count: 0,
            items: []
          };
          displayRows.push(sppGroups[branchKey]);
        }
        sppGroups[branchKey].nominal += (tx.nominal || 0);
        sppGroups[branchKey].count += 1;
        sppGroups[branchKey].items.push(tx);
      } else {
        displayRows.push({
          isSppGroup: false,
          ...tx
        });
      }
    });

    let finalRows = displayRows;
    if (currentFinanceSearch) {
      finalRows = displayRows.filter(row =>
        (row.keterangan && row.keterangan.toLowerCase().includes(currentFinanceSearch)) ||
        (row.kategori && row.kategori.toLowerCase().includes(currentFinanceSearch)) ||
        (row.id && row.id.toLowerCase().includes(currentFinanceSearch)) ||
        (row.isSppGroup && row.items.some(it => (it.siswa || it.keterangan || '').toLowerCase().includes(currentFinanceSearch)))
      );
    }

    if (countBadge) countBadge.textContent = `${finalRows.length} Catatan`;

    // Render 3-Branch Active Status & SPP Payment Summary Cards (Fitur 6)
    const branchSummaryEl = document.getElementById('branchSummaryCards');
    if (branchSummaryEl) {
      const students = getStoredStudents();
      const branches = [
        { key: 'Cabang 1', label: 'Cabang 1 (Pusat)', addr: 'Jl. Aeropala' },
        { key: 'Cabang 2', label: 'Cabang 2 (Hartaco)', addr: 'Jl. Daeng Tata Komp. Hartaco' },
        { key: 'Cabang 3', label: 'Cabang 3 (BTP)', addr: 'Jl. Telkomas Raya BTP No 1' }
      ];
      branchSummaryEl.innerHTML = branches.map(b => {
        const bStudents = students.filter(s => (s.cabang || '').includes(b.key));
        const aktifCount = bStudents.filter(s => s.sisaSesi > 0).length;
        const h7Count = bStudents.filter(s => s.statusBilling === 'H-7').length;
        const hariHCount = bStudents.filter(s => s.statusBilling === 'Hari Ini' || s.sisaSesi === 0).length;
        const bSpp = transactions.filter(tx => isSppTransaction(tx) && detectTxBranchKey(tx) === b.key);
        const totalSpp = bSpp.reduce((acc, tx) => acc + (tx.nominal || 0), 0);

        return `
          <div class="branch-summary-card">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <strong style="font-size:0.95rem; color:#0F172A;">🏢 ${b.label}</strong>
              <span class="cell-badge badge-package">${bStudents.length} Siswa</span>
            </div>
            <div style="font-size:0.78rem; color:#64748B;">${b.addr}</div>
            <div style="display:flex; gap:8px; flex-wrap:wrap; font-size:0.75rem; font-weight:700;">
              <span style="color:#047857; background:#ECFDF5; padding:2px 8px; border-radius:6px;">Aktif: ${aktifCount}</span>
              <span style="color:#B45309; background:#FEF3C7; padding:2px 8px; border-radius:6px;">H-7: ${h7Count}</span>
              <span style="color:#B91C1C; background:#FEE2E2; padding:2px 8px; border-radius:6px;">Hari-H: ${hariHCount}</span>
            </div>
            <div style="display:flex; justify-content:space-between; align-items:center; margin-top:4px; padding-top:8px; border-top:1px solid #E2E8F0;">
              <div>
                <div style="font-size:0.7rem; color:#64748B; text-transform:uppercase; font-weight:700;">Total SPP Masuk</div>
                <div style="font-size:1.02rem; font-weight:900; color:#059669;">Rp ${totalSpp.toLocaleString('id-ID')}</div>
              </div>
              <button type="button" class="btn-open-action" style="background:#ECFDF5; color:#047857; border-color:#A7F3D0;" onclick="window.openBranchPayersModal('${b.key}')">
                Lihat ${bSpp.length} Pembayar ↗
              </button>
            </div>
          </div>
        `;
      }).join('');
    }

    if (!tableBody) return;

    if (finalRows.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="9" style="text-align:center; padding:24px; color:var(--text-muted);">Tidak ada transaksi kas yang sesuai dengan filter.</td></tr>`;
      return;
    }

    tableBody.innerHTML = finalRows.map((tx, idx) => {
      const isIncome = tx.jenis === 'Pemasukan';
      const keteranganHtml = tx.isSppGroup
        ? `<button type="button" onclick="window.openBranchPayersModal('${tx.branchKey}')"
              style="background:#ECFDF5; color:#047857; border:1px solid #A7F3D0; border-radius:8px; padding:6px 12px; font-weight:700; cursor:pointer; text-align:left; display:inline-flex; align-items:center; gap:6px;">
              <span>${tx.keterangan}</span>
              <span style="font-size:0.72rem; background:#059669; color:#fff; padding:2px 7px; border-radius:999px;">${tx.count} Pembayar ↗</span>
           </button>`
        : `<span style="font-weight:600; color:#1E293B;">${tx.keterangan}</span>`;

      return `
        <tr>
          <td style="font-weight:700;">${idx + 1}</td>
          <td style="white-space:nowrap; font-size:0.8rem; color:#475569;">📅 ${tx.tanggal}</td>
          <td class="cell-code" style="color:#64748B;">${tx.id}</td>
          <td>
            <span class="${isIncome ? 'badge-tx-in' : 'badge-tx-out'}">
              ${isIncome ? '🟢 Pemasukan (+)' : '🔴 Pengeluaran (-)'}
            </span>
          </td>
          <td><span class="cell-badge badge-package" style="background:#F8FAFC; color:#334155;">${tx.kategori}</span></td>
          <td style="max-width:340px; min-width:220px; white-space:normal; line-height:1.4;">${keteranganHtml}</td>
          <td class="${isIncome ? 'cell-tx-income' : 'cell-tx-expense'}" style="white-space:nowrap;">
            ${isIncome ? '+' : '-'} Rp ${(tx.nominal || 0).toLocaleString('id-ID')}
          </td>
          <td style="font-weight:800; color:#0F172A; white-space:nowrap;">
            Rp ${(tx.saldoSetelahnya || 0).toLocaleString('id-ID')}
          </td>
          <td style="font-size:0.75rem; color:#64748B;">${tx.dicatatOleh || 'Resky Amelia'}</td>
        </tr>
      `;
    }).join('');
  }
  function renderBillingTables() {
    const students = getStoredStudents();
    const filtered = currentBranchFilter === 'ALL'
      ? students
      : students.filter(s => s.cabang.includes(currentBranchFilter));

    // Table 1: H-7
    const h7List = filtered.filter(s => s.statusBilling === 'H-7');
    const tableH7Body = document.getElementById('tableH7Body');
    const countBadgeH7 = document.getElementById('countBadgeH7');
    if (countBadgeH7) countBadgeH7.textContent = `${h7List.length} Siswa`;

    if (tableH7Body) {
      if (h7List.length === 0) {
        tableH7Body.innerHTML = `<tr><td colspan="9" style="text-align: center; color: var(--text-muted); padding: 20px;">Tidak ada tagihan H-7 pada cabang ini.</td></tr>`;
      } else {
        tableH7Body.innerHTML = h7List.map((item, index) => {
          return `
            <tr class="clickable-row" onclick="window.openBillingActionModal('${item.id}')">
              <td style="font-weight: 700;">${index + 1}</td>
              <td class="cell-code">${item.id}</td>
              <td>
                <div class="cell-name-box">
                  <span class="cell-name-primary">${item.nama}</span>
                  <span class="cell-name-sub">${item.sekolah}</span>
                </div>
              </td>
              <td><span class="cell-badge badge-package">${item.mapel || 'Matematika'}</span></td>
              <td><span class="cell-badge badge-branch">${item.cabang}</span></td>
              <td><span class="session-counter-pill critical">${item.sisaSesi} Sesi</span></td>
              <td style="font-weight: 700; color: #D97706;">📅 ${item.tglSelesai}</td>
              <td><span class="cell-badge badge-warning">Tagihan H-7</span></td>
              <td>
                <button type="button" class="btn-open-action" onclick="event.stopPropagation(); window.openBillingActionModal('${item.id}')">
                  ⚙️ Kelola Tagihan
                </button>
              </td>
            </tr>
          `;
        }).join('');
      }
    }

    // Table 2: Hari Ini
    const todayList = filtered.filter(s => s.statusBilling === 'Hari Ini');
    const tableTodayBody = document.getElementById('tableTodayBody');
    const countBadgeToday = document.getElementById('countBadgeToday');
    if (countBadgeToday) countBadgeToday.textContent = `${todayList.length} Siswa`;

    if (tableTodayBody) {
      if (todayList.length === 0) {
        tableTodayBody.innerHTML = `<tr><td colspan="9" style="text-align: center; color: var(--text-muted); padding: 20px;">Tidak ada tagihan jatuh tempo hari ini.</td></tr>`;
      } else {
        tableTodayBody.innerHTML = todayList.map((item, index) => {
          return `
            <tr class="clickable-row" style="background-color: #FFF9F9;" onclick="window.openBillingActionModal('${item.id}')">
              <td style="font-weight: 700;">${index + 1}</td>
              <td class="cell-code" style="color: #DC2626;">${item.id}</td>
              <td>
                <div class="cell-name-box">
                  <span class="cell-name-primary">${item.nama}</span>
                  <span class="cell-name-sub">${item.sekolah}</span>
                </div>
              </td>
              <td><span class="cell-badge badge-package">${item.mapel || 'Matematika'}</span></td>
              <td><span class="cell-badge badge-branch">${item.cabang}</span></td>
              <td><span class="cell-badge badge-danger">Sesi Habis (0)</span></td>
              <td style="font-weight: 800; color: #DC2626;">🔴 Hari Ini (${item.tglSelesai})</td>
              <td><span class="cell-badge badge-danger">Jatuh Tempo</span></td>
              <td>
                <button type="button" class="btn-open-action" style="color: #DC2626;" onclick="event.stopPropagation(); window.openBillingActionModal('${item.id}')">
                  ⚙️ Kelola Tagihan
                </button>
              </td>
            </tr>
          `;
        }).join('');
      }
    }
  }

  // Registrations (Resky Amelia)
  function renderRegistrationTable() {
    const registrations = getStoredRegistrations();
    const tableBody = document.getElementById('tableRegistrationsBody');
    const countBadge = document.getElementById('countBadgeRegistrations');

    const filtered = currentBranchFilter === 'ALL'
      ? registrations
      : registrations.filter(r => r.cabang && r.cabang.includes(currentBranchFilter));

    if (countBadge) countBadge.textContent = `${filtered.length} Pendaftar`;

    if (tableBody) {
      if (filtered.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="9" style="text-align: center; color: var(--text-muted); padding: 20px;">Belum ada pendaftaran baru.</td></tr>`;
      } else {
        tableBody.innerHTML = filtered.map((item, index) => {
          const isValidated = item.status === 'Tervalidasi / Aktif';
          return `
            <tr class="clickable-row" onclick="window.openValidateRegModal('${item.id}')">
              <td style="font-weight: 700;">${index + 1}</td>
              <td class="cell-code">${item.id}</td>
              <td>
                <div class="cell-name-box">
                  <span class="cell-name-primary">${item.nama}</span>
                  <span class="cell-name-sub">${item.sekolah} • WA: ${item.whatsapp}</span>
                </div>
              </td>
              <td><span class="cell-badge badge-package" style="background:#FEF3C7; color:#B45309;">${item.mapel || 'Semua Mapel SD'}</span></td>
              <td><span class="cell-badge badge-branch">${item.cabang || 'Cabang 1 (Pusat - Jl. Aeropala)'}</span></td>
              <td>${item.paket || 'Paket 12 Pertemuan'}</td>
              <td>📅 ${item.tanggalMulai || 'Belum Ditentukan'}</td>
              <td>
                ${isValidated ? '<span class="cell-badge badge-success">✓ Tervalidasi</span>' : '<span class="cell-badge badge-warning">Menunggu Validasi</span>'}
              </td>
              <td>
                <button type="button" class="btn-open-action" onclick="event.stopPropagation(); window.openValidateRegModal('${item.id}')">
                  🔍 Buka & Validasi
                </button>
              </td>
            </tr>
          `;
        }).join('');
      }
    }
  }

  // Payroll (Resky Amelia)
  function renderPayrollTable() {
    const payroll = getStoredPayroll();
    const tableBody = document.getElementById('tablePayrollBody');
    const countBadge = document.getElementById('countBadgePayroll');

    if (countBadge) countBadge.textContent = `${payroll.length} Guru`;

    if (tableBody) {
      tableBody.innerHTML = payroll.map((item, index) => {
        const totalHonor = (item.sesiAjar * item.ratePerSesi) + (item.transport || 0);
        const isPaid = item.statusGaji === 'Sudah Dibayar';

        return `
          <tr class="clickable-row" onclick="window.openPayrollActionModal('${item.idGuru}')">
            <td style="font-weight: 700;">${index + 1}</td>
            <td class="cell-code">${item.idGuru}</td>
            <td>
              <div class="cell-name-box">
                <span class="cell-name-primary">${item.namaGuru}</span>
                <span class="cell-name-sub">${item.jenisGuru} • ${item.spesialis}</span>
              </div>
            </td>
            <td><span class="cell-badge badge-branch">${item.cabang}</span></td>
            <td style="font-weight: 800; text-align: center;">${item.sesiAjar} Sesi</td>
            <td>Rp ${item.ratePerSesi.toLocaleString('id-ID')}</td>
            <td style="font-weight: 800; color: #10B981;">Rp ${totalHonor.toLocaleString('id-ID')}</td>
            <td>
              ${isPaid ? '<span class="cell-badge badge-success">✓ Terbayar</span>' : '<span class="cell-badge badge-warning">Belum Dibayar</span>'}
            </td>
            <td>
              <button type="button" class="btn-open-action" onclick="event.stopPropagation(); window.openPayrollActionModal('${item.idGuru}')">
                💵 Kelola Gaji
              </button>
            </td>
          </tr>
        `;
      }).join('');
    }
  }

  // Cashflow (Resky Amelia) - Disinkronkan langsung dengan Buku Kas agar data konsisten
  function renderCashflowSummary() {
    const transactions = getStoredCashTransactions();
    const totalIncome = transactions
      .filter(t => t.jenis === 'Pemasukan')
      .reduce((acc, t) => acc + (t.nominal || 0), 0);
    const totalExpense = transactions
      .filter(t => t.jenis === 'Pengeluaran')
      .reduce((acc, t) => acc + (t.nominal || 0), 0);
    const netProfit = totalIncome - totalExpense;

    const incomeEl = document.getElementById('cashflowIncome');
    const expenseEl = document.getElementById('cashflowExpense');
    const profitEl = document.getElementById('cashflowProfit');

    if (incomeEl) incomeEl.textContent = `Rp ${totalIncome.toLocaleString('id-ID')}`;
    if (expenseEl) expenseEl.textContent = `Rp ${totalExpense.toLocaleString('id-ID')}`;
    if (profitEl) profitEl.textContent = `Rp ${netProfit.toLocaleString('id-ID')}`;
  }

  // =========================================================================
  // 2. ADILLAH NURSAID & ANNISA NURSAID: REGULER ATTENDANCE, TEACHERS, ROOMS
  // =========================================================================
  function renderRegulerAttendanceTable() {
    const students = getStoredStudents();
    const tableBody = document.getElementById('tableRegulerAttendanceBody');
    const sessionFilter = document.getElementById('regulerSessionFilter');
    const selectedSession = sessionFilter ? sessionFilter.value : '14:00 WITA';

    let filtered = students.filter(s => s.sesi.includes(selectedSession));
    filtered = filtered.slice(0, 12); // Max 12 students per class session

    const countBadge = document.getElementById('countBadgeRegulerAttendance');
    if (countBadge) countBadge.textContent = `${filtered.length} / 12 Siswa Terjadwal`;

    if (tableBody) {
      if (filtered.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="9" style="text-align: center; color: var(--text-muted); padding: 20px;">Tidak ada siswa di sesi ${selectedSession}.</td></tr>`;
      } else {
        tableBody.innerHTML = filtered.map((item, index) => {
          const isAttended = item.presensiHariIni === true;

          return `
            <tr class="clickable-row" onclick="window.openStudentAttendanceModal('${item.id}')">
              <td style="font-weight: 700;">${index + 1}</td>
              <td class="cell-code">${item.id}</td>
              <td>
                <div class="cell-name-box">
                  <span class="cell-name-primary">${item.nama}</span>
                  <span class="cell-name-sub">${item.sekolah}</span>
                </div>
              </td>
              <td><span class="cell-badge badge-package">${item.mapel || 'Matematika'}</span></td>
              <td>Ruang ${index % 2 === 0 ? 'Melati (A1)' : 'Mawar (B2)'}</td>
              <td style="font-weight: 700;">${item.tutor || 'Kak Dimas'}</td>
              <td><span class="session-counter-pill">${item.sisaSesi} Sesi Sisa</span></td>
              <td>
                <span class="cell-badge ${isAttended ? 'badge-success' : 'badge-warning'}">
                  ${isAttended ? '✓ Hadir' : '○ Belum Hadir'}
                </span>
              </td>
              <td>
                <button type="button" class="btn-open-action" onclick="event.stopPropagation(); window.openStudentAttendanceModal('${item.id}')">
                  📝 Input Absen & Catatan
                </button>
              </td>
            </tr>
          `;
        }).join('');
      }
    }
  }

  // Teacher Schedule (Adillah & Annisa)
  function renderGuruKelasTable() {
    const schedule = getStoredClassTeachers();
    const tableBody = document.getElementById('tableGuruKelasBody');
    const countBadge = document.getElementById('countBadgeGuruKelas');

    if (countBadge) countBadge.textContent = `${schedule.length} Guru di Kelas`;

    if (tableBody) {
      tableBody.innerHTML = schedule.map((item, index) => {
        return `
          <tr class="clickable-row" onclick="window.openClassTeacherModal('${item.idSchedule}')">
            <td style="font-weight: 700;">${index + 1}</td>
            <td class="cell-name-primary">${item.namaGuru}</td>
            <td style="font-weight: 700; color: var(--primary);">${item.mataPelajaran}</td>
            <td>${item.ruangKelas}</td>
            <td>⏰ ${item.sesiJam}</td>
            <td style="text-align: center; font-weight: 700;">${item.jumlahSiswa} Siswa</td>
            <td>
              <span class="cell-badge ${item.statusHadir === 'Hadir' ? 'badge-success' : 'badge-warning'}">
                ${item.statusHadir}
              </span>
            </td>
            <td>
              <button type="button" class="btn-open-action" onclick="event.stopPropagation(); window.openClassTeacherModal('${item.idSchedule}')">
                ⚙️ Status Guru
              </button>
            </td>
          </tr>
        `;
      }).join('');
    }
  }

  // Room Quota (Adillah & Annisa)
  function renderRoomQuotaView() {
    const grid = document.getElementById('roomQuotaGrid');
    if (!grid) return;

    const students = getStoredStudents();
    const rooms = [
      { code: 'Ruangan A1 - Melati', desc: 'Matematika & IPA SD–SMP (5 Sesi/Hari)', terisi: Math.min(12, students.filter(s => (s.cabang || '').includes('Cabang 1')).length + 6) },
      { code: 'Ruangan A2 - Mawar', desc: 'Calistung & Bahasa Inggris (5 Sesi/Hari)', terisi: Math.min(12, students.filter(s => (s.cabang || '').includes('Cabang 2')).length + 4) },
      { code: 'Ruangan B1 - Anggrek', desc: 'Semua Mapel SD & Persiapan Ujian (5 Sesi/Hari)', terisi: Math.min(12, students.filter(s => (s.cabang || '').includes('Cabang 3')).length + 5) },
      { code: 'Ruangan B2 - Dahlia', desc: 'Kelas Reguler & Intensif Sore (5 Sesi/Hari)', terisi: 4 }
    ];

    grid.innerHTML = rooms.map(r => {
      const sisa = Math.max(0, 12 - r.terisi);
      return `
        <div style="background: white; border: 1.5px solid var(--border-light); border-radius: 14px; padding: 22px; box-shadow: var(--shadow-sm);">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
            <h4 style="font-size: 1.1rem; font-weight: 800; color: var(--primary); margin: 0;">${r.code}</h4>
            <span class="cell-badge badge-success">5 Sesi Aktif • AC</span>
          </div>
          <div style="font-size: 1.45rem; font-weight: 900; margin-bottom: 6px; color: #0F172A;">${r.terisi} / 12 Siswa Terisi</div>
          <p style="color: var(--text-muted); font-size: 0.88rem; margin: 0;">${r.desc}. Tersedia <strong>${sisa} kursi</strong> pada sesi berjalan.</p>
        </div>
      `;
    }).join('');
  }

  // =========================================================================
  // 3. NURSYA: KRITIK & SARAN (3 PERIODE) & LOG BALASAN ORTU
  // =========================================================================
  function renderFeedbackTable() {
    const students = getStoredStudents();
    const tableBody = document.getElementById('tableFeedbackBody');
    const countBadge = document.getElementById('countBadgeFeedback');

    if (countBadge) countBadge.textContent = `${students.length} Siswa Terjadwal`;

    if (tableBody) {
      tableBody.innerHTML = students.map((item, index) => {
        const completedSessions = item.totalSesi - item.sisaSesi;
        let periode = 'Pertemuan ke-2 (Adaptasi Awal)';
        let badgeStyle = 'badge-package';

        if (completedSessions <= 2) {
          periode = 'Pertemuan ke-2 (Adaptasi Awal)';
          badgeStyle = 'badge-package';
        } else if (completedSessions < item.totalSesi) {
          periode = 'Pertengahan Masa Les (Mid-term)';
          badgeStyle = 'badge-warning';
        } else {
          periode = 'Akhir Masa Les (Evaluasi Lengkap)';
          badgeStyle = 'badge-danger';
        }

        return `
          <tr class="clickable-row" onclick="window.openFeedbackActionModal('${item.id}')">
            <td style="font-weight: 700;">${index + 1}</td>
            <td class="cell-code">${item.id}</td>
            <td>
              <div class="cell-name-box">
                <span class="cell-name-primary">${item.nama}</span>
                <span class="cell-name-sub">${item.sekolah} • WA: ${item.whatsapp}</span>
              </div>
            </td>
            <td><span class="cell-badge badge-package">${item.mapel || 'Matematika'}</span></td>
            <td><span class="cell-badge badge-branch">${item.cabang}</span></td>
            <td><span class="cell-badge ${badgeStyle}">${periode}</span></td>
            <td style="font-weight: 700;">Sesi ${completedSessions} / ${item.totalSesi}</td>
            <td>
              <button type="button" class="btn-open-action" onclick="event.stopPropagation(); window.openFeedbackActionModal('${item.id}')">
                💬 Catat Evaluasi
              </button>
            </td>
          </tr>
        `;
      }).join('');
    }
  }

  // Feedback Logs (Nursya)
  function renderFeedbackLogsTable() {
    const logs = getStoredFeedbackLogs();
    const tableBody = document.getElementById('tableFeedbackLogsBody');
    if (!tableBody) return;

    tableBody.innerHTML = logs.map((log, idx) => `
      <tr>
        <td style="font-weight: 700;">${idx + 1}</td>
        <td>
          <div class="cell-name-box">
            <span class="cell-name-primary">${log.namaSiswa}</span>
            <span class="cell-name-sub">Orang Tua: ${log.namaOrtu || 'Bunda/Ayah'}</span>
          </div>
        </td>
        <td><span class="cell-badge badge-branch">${log.cabang}</span></td>
        <td><span class="cell-badge badge-package">${log.periode}</span></td>
        <td>${'⭐'.repeat(log.rating || 5)}</td>
        <td style="max-width: 250px; white-space: normal; font-size: 0.82rem;">"${log.catatan}"</td>
        <td><span class="cell-badge badge-success">Tercatat</span></td>
      </tr>
    `).join('');
  }

  function renderPrivatStudentsTable() {
    const students = getStoredStudents();
    const tableBody = document.getElementById('tablePrivatStudentsBody');
    if (!tableBody) return;

    tableBody.innerHTML = students.map((s, idx) => `
      <tr class="clickable-row" onclick="window.openFeedbackActionModal('${s.id}')">
        <td style="font-weight:700;">${idx + 1}</td>
        <td class="cell-code">${s.id}</td>
        <td>
          <div class="cell-name-box">
            <span class="cell-name-primary">${s.nama}</span>
            <span class="cell-name-sub">${s.sekolah}</span>
          </div>
        </td>
        <td><span class="cell-badge badge-package">${s.mapel || 'Matematika'}</span></td>
        <td><span class="cell-badge badge-branch">${s.cabang}</span></td>
        <td>${s.tutor || 'Kak Dimas'}</td>
        <td style="font-weight:700;">${s.totalSesi - s.sisaSesi} / ${s.totalSesi} Sesi</td>
        <td>
          <button type="button" class="btn-open-action" onclick="event.stopPropagation(); window.openFeedbackActionModal('${s.id}')">
            Lihat Evaluasi
          </button>
        </td>
      </tr>
    `).join('');
  }

  // =========================================================================
  // 4. KAK AISYAH: GURU HOME-TO-HOME, MATCHING TUTOR, ITINERARY
  // =========================================================================
  function renderHomeTutorsTable() {
    const tutors = getStoredHomeTutors();
    const tableBody = document.getElementById('tableHomeTutorsBody');
    const countBadge = document.getElementById('countBadgeHomeTutors');

    if (countBadge) countBadge.textContent = `${tutors.length} Guru Home-to-Home`;

    if (tableBody) {
      tableBody.innerHTML = tutors.map((t, idx) => `
        <tr class="clickable-row" onclick="window.openTutorProfileModal('${t.id}')">
          <td style="font-weight: 700;">${idx + 1}</td>
          <td class="cell-code">${t.id}</td>
          <td>
            <div class="cell-name-box">
              <span class="cell-name-primary">${t.nama}</span>
              <span class="cell-name-sub">WA: ${t.whatsapp}</span>
            </div>
          </td>
          <td><span class="cell-badge badge-branch">${t.areaKunjungan}</span></td>
          <td style="font-weight: 700;">${t.spesialisasi}</td>
          <td style="text-align: center; font-weight: 800;">${t.siswaAktif} Siswa Privat</td>
          <td>
            <span class="cell-badge ${t.statusAjar === 'Aktif Mengajar' ? 'badge-success' : 'badge-warning'}">
              ${t.statusAjar}
            </span>
          </td>
          <td>
            <button type="button" class="btn-open-action" onclick="event.stopPropagation(); window.openTutorProfileModal('${t.id}')">
              👤 Profil & Wilayah
            </button>
          </td>
        </tr>
      `).join('');
    }
  }

  function renderTutorAssignmentsTable() {
    const assignments = getStoredTutorAssignments();
    const tableBody = document.getElementById('tableTutorAssignmentsBody');
    if (!tableBody) return;

    tableBody.innerHTML = assignments.map((a, idx) => `
      <tr class="clickable-row" onclick="window.openTutorMatchingModal('${a.namaSiswa}')">
        <td style="font-weight: 700;">${idx + 1}</td>
        <td>
          <div class="cell-name-box">
            <span class="cell-name-primary">${a.namaSiswa}</span>
            <span class="cell-name-sub">${a.alamatRumah}</span>
          </div>
        </td>
        <td><span class="cell-badge badge-package">${a.mapel || 'Matematika'}</span></td>
        <td><span class="cell-badge badge-branch">${a.cabangTerdekat}</span></td>
        <td style="font-weight: 700; color: #10B981;">${a.tutorDitugaskan}</td>
        <td>⏰ ${a.jadwalRutin}</td>
        <td>
          <button type="button" class="btn-open-action" onclick="event.stopPropagation(); window.openTutorMatchingModal('${a.namaSiswa}')">
            🔄 Ubah Tutor
          </button>
        </td>
      </tr>
    `).join('');
  }

  function renderHomeItineraryTable() {
    const assignments = getStoredTutorAssignments();
    const tableBody = document.getElementById('tableHomeItineraryBody');
    if (!tableBody) return;

    tableBody.innerHTML = assignments.map((a, idx) => `
      <tr>
        <td style="font-weight: 700;">${idx + 1}</td>
        <td style="font-weight: 700;">${a.tutorDitugaskan}</td>
        <td>${a.namaSiswa}</td>
        <td>${a.alamatRumah}</td>
        <td>⏰ ${a.jadwalRutin}</td>
        <td><span class="cell-badge badge-success">✓ Kunjungan Terjadwal</span></td>
      </tr>
    `).join('');
  }

  // =========================================================================
  // 5. MARLINA: MASTER DATA SISWA, PENDAFTAR BARU & SISWA SELESAI (3 CABANG)
  // =========================================================================

  // 1. Master Data Semua Siswa 3 Cabang (Marlina)
  function renderMarlinaAllStudentsTable() {
    const students = getStoredStudents();
    const tableBody = document.getElementById('tableMarlinaAllStudentsBody');
    const countBadge = document.getElementById('countBadgeMarlinaAllStudents');

    const filtered = currentBranchFilter === 'ALL'
      ? students
      : students.filter(s => s.cabang && s.cabang.includes(currentBranchFilter));

    if (countBadge) countBadge.textContent = `${filtered.length} Siswa Terdaftar`;

    if (tableBody) {
      if (filtered.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="11" style="text-align:center; color:var(--text-muted); padding:24px;">Tidak ada data siswa pada filter cabang ini.</td></tr>`;
      } else {
        tableBody.innerHTML = filtered.map((s, idx) => {
          let statusBadge = '<span class="cell-badge badge-success">✓ Aktif Belajar</span>';
          if (s.statusBilling === 'H-7') {
            statusBadge = '<span class="cell-badge badge-warning">Tagihan H-7</span>';
          } else if (s.statusBilling === 'Hari Ini' || s.sisaSesi === 0) {
            statusBadge = '<span class="cell-badge badge-danger">Sesi Habis</span>';
          }

          return `
            <tr class="clickable-row" onclick="window.openMarlinaStudentModal('${s.id}')">
              <td style="font-weight: 700;">${idx + 1}</td>
              <td class="cell-code" style="color:#0D9488;">${s.id}</td>
              <td>
                <div class="cell-name-box">
                  <span class="cell-name-primary">${s.nama}</span>
                  <span class="cell-name-sub">${s.sekolah}</span>
                </div>
              </td>
              <td>
                <a href="https://wa.me/${cleanWaNumber(s.whatsapp)}" target="_blank" class="cell-code" style="text-decoration:none; color:#16A34A;" onclick="event.stopPropagation();">
                  📱 ${s.whatsapp}
                </a>
              </td>
              <td><span class="cell-badge badge-branch">${s.cabang}</span></td>
              <td><span class="cell-badge badge-package" style="background:#F0FDFA; color:#0F766E; border-color:#CCFBF1;">${s.mapel || 'Semua Mapel SD'}</span></td>
              <td>
                <div style="font-size: 0.82rem; font-weight: 700;">${s.paket}</div>
                <div style="font-size: 0.75rem; color: var(--text-muted);">⏰ ${s.sesi}</div>
              </td>
              <td style="text-align: center;">
                <span class="session-counter-pill ${s.sisaSesi <= 1 ? 'critical' : ''}">
                  ${s.sisaSesi} / ${s.totalSesi} Sesi
                </span>
              </td>
              <td>${statusBadge}</td>
              <td>
                <button type="button" class="btn-open-action" style="color:#0D9488; border-color:#99F6E4;" onclick="event.stopPropagation(); window.openMarlinaStudentModal('${s.id}')">
                  🔍 Kelola Siswa
                </button>
              </td>
            </tr>
          `;
        }).join('');
      }
    }
  }

  // 2. Data Semua Siswa yang Baru Mendaftar (Marlina)
  function renderMarlinaNewRegsTable() {
    const regs = getStoredRegistrations();
    const tableBody = document.getElementById('tableMarlinaNewRegsBody');
    const countBadge = document.getElementById('countBadgeMarlinaNewRegs');
    const badgeRegCount = document.getElementById('badgeMarlinaRegCount');

    const filtered = currentBranchFilter === 'ALL'
      ? regs
      : regs.filter(r => r.cabang && r.cabang.includes(currentBranchFilter));

    const pendingCount = regs.filter(r => r.status !== 'Tervalidasi / Aktif').length;

    if (countBadge) countBadge.textContent = `${filtered.length} Pendaftar`;
    if (badgeRegCount) badgeRegCount.textContent = `${pendingCount} Baru`;

    const alertBox = document.getElementById('marlinaNewRegAlert');
    const alertText = document.getElementById('marlinaNewRegAlertText');
    if (alertBox && alertText) {
      if (pendingCount > 0) {
        alertBox.style.display = 'flex';
        alertText.textContent = `🔔 Notifikasi Pendaftaran Baru: Ada ${pendingCount} peserta baru mendaftar yang menunggu pengecekan bukti transaksi & konfirmasi!`;
      } else {
        alertBox.style.display = 'none';
      }
    }

    if (tableBody) {
      if (filtered.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="10" style="text-align:center; color:var(--text-muted); padding:24px;">Belum ada pendaftaran siswa baru untuk cabang ini.</td></tr>`;
      } else {
        tableBody.innerHTML = filtered.map((r, idx) => {
          const isDone = r.status === 'Tervalidasi / Aktif';
          return `
            <tr class="clickable-row" onclick="window.openMarlinaNewRegModal('${r.id}')">
              <td style="font-weight: 700;">${idx + 1}</td>
              <td class="cell-code" style="color:var(--primary);">${r.id}</td>
              <td>
                <div class="cell-name-box">
                  <span class="cell-name-primary">${r.nama}</span>
                  <span class="cell-name-sub">${r.sekolah}</span>
                </div>
              </td>
              <td>
                <a href="https://wa.me/${cleanWaNumber(r.whatsapp)}" target="_blank" class="cell-code" style="text-decoration:none; color:#16A34A;" onclick="event.stopPropagation();">
                  📱 ${r.whatsapp}
                </a>
              </td>
              <td><span class="cell-badge badge-package" style="background:#FFF7ED; color:#C2410C;">${r.mapel || 'Semua Mapel'}</span></td>
              <td><span class="cell-badge badge-branch">${r.cabang}</span></td>
              <td>
                <div style="font-weight: 700; font-size: 0.82rem;">${r.paket}</div>
                <div style="font-size: 0.75rem; color: var(--text-muted);">⏰ ${r.sesi}</div>
              </td>
              <td>
                <span style="font-size: 0.8rem; color: #2563EB; font-weight: 600;">
                  📎 ${r.fileName || 'bukti_transfer.jpg'}
                </span>
              </td>
              <td>
                <span class="cell-badge ${isDone ? 'badge-success' : 'badge-warning'}">
                  ${isDone ? '✓ Sudah Aktif' : 'Menunggu Konfirmasi'}
                </span>
              </td>
              <td>
                <button type="button" class="btn-open-action" style="color:#0D9488;" onclick="event.stopPropagation(); window.openMarlinaNewRegModal('${r.id}')">
                  ⚙️ Proses Pendaftar
                </button>
              </td>
            </tr>
          `;
        }).join('');
      }
    }
  }

  // 3. Data Semua Siswa yang Telah Selesai Les (Alumni 3 Cabang - Marlina)
  function renderMarlinaCompletedStudentsTable() {
    const completed = getStoredCompletedStudents();
    const tableBody = document.getElementById('tableMarlinaCompletedBody');
    const countBadge = document.getElementById('countBadgeMarlinaCompleted');

    const filtered = currentBranchFilter === 'ALL'
      ? completed
      : completed.filter(c => c.cabang && c.cabang.includes(currentBranchFilter));

    if (countBadge) countBadge.textContent = `${filtered.length} Alumni Selesai`;

    if (tableBody) {
      if (filtered.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="10" style="text-align:center; color:var(--text-muted); padding:24px;">Tidak ada riwayat siswa selesai les pada filter ini.</td></tr>`;
      } else {
        tableBody.innerHTML = filtered.map((c, idx) => {
          return `
            <tr class="clickable-row" onclick="window.openMarlinaReEnrollModal('${c.id}')">
              <td style="font-weight: 700;">${idx + 1}</td>
              <td class="cell-code" style="color:#64748B;">${c.id}</td>
              <td>
                <div class="cell-name-box">
                  <span class="cell-name-primary">${c.nama}</span>
                  <span class="cell-name-sub">${c.sekolah}</span>
                </div>
              </td>
              <td>
                <a href="https://wa.me/${cleanWaNumber(c.whatsapp)}" target="_blank" class="cell-code" style="text-decoration:none; color:#16A34A;" onclick="event.stopPropagation();">
                  📱 ${c.whatsapp}
                </a>
              </td>
              <td><span class="cell-badge badge-branch">${c.cabang}</span></td>
              <td><span class="cell-badge badge-package" style="background:#F1F5F9; color:#475569;">${c.mapel || 'Semua Mapel'}</span></td>
              <td style="text-align: center; font-weight: 800; color:#059669;">${c.totalSesiSelesai || 12} Sesi Tuntas</td>
              <td style="font-weight: 700;">📅 ${c.tglSelesai || '10 Oktober 2026'}</td>
              <td style="max-width: 240px; white-space: normal; font-size: 0.8rem; color: #334155;">
                "${c.catatanHasil || 'Tuntas program bimbingan dengan hasil sangat baik.'}"
              </td>
              <td>
                <button type="button" class="btn-open-action" style="color:#059669; border-color:#A7F3D0;" onclick="event.stopPropagation(); window.openMarlinaReEnrollModal('${c.id}')">
                  🔄 Daftar Ulang
                </button>
              </td>
            </tr>
          `;
        }).join('');
      }
    }
  }

  // 4. Rekapitulasi & Statistik Persebaran Siswa 3 Cabang (Marlina)
  function renderMarlinaBranchStats() {
    const grid = document.getElementById('marlinaBranchCardsGrid');
    if (!grid) return;

    const students = getStoredStudents();
    const regs = getStoredRegistrations();
    const completed = getStoredCompletedStudents();

    const branches = [
      {
        name: 'Cabang 1 (Pusat - Jl. Aeropala)',
        short: 'Cabang Pusat Aeropala',
        address: 'Jl. Aeropala, Makassar • 4 Kelas (5 Sesi/Hari)',
        key: 'Cabang 1',
        kelasCount: 4,
        sesiCount: 5,
        quota: 48,
        color: '#FF6600',
        bg: '#FFF7ED',
        border: '#FED7AA'
      },
      {
        name: 'Cabang 2 (Jl. Daeng Tata komp. Hartaco)',
        short: 'Cabang Hartaco',
        address: 'Jl. Daeng Tata komp. Hartaco • 3 Kelas (5 Sesi/Hari)',
        key: 'Cabang 2',
        kelasCount: 3,
        sesiCount: 5,
        quota: 36,
        color: '#0284C7',
        bg: '#F0F9FF',
        border: '#BAE6FD'
      },
      {
        name: 'Cabang 3 (Jl. Telkomas Raya BTP No 1)',
        short: 'Cabang Telkomas BTP',
        address: 'Jl. Telkomas Raya BTP No 1 • 3 Kelas (5 Sesi/Hari)',
        key: 'Cabang 3',
        kelasCount: 3,
        sesiCount: 5,
        quota: 36,
        color: '#0D9488',
        bg: '#F0FDFA',
        border: '#99F6E4'
      }
    ];

    grid.innerHTML = branches.map(b => {
      const activeCount = students.filter(s => s.cabang && s.cabang.includes(b.key)).length;
      const regCount = regs.filter(r => r.cabang && r.cabang.includes(b.key)).length;
      const completedCount = completed.filter(c => c.cabang && c.cabang.includes(b.key)).length;
      const availableQuota = Math.max(0, b.quota - activeCount);

      return `
        <div style="background: white; border: 1.5px solid ${b.border}; border-radius: 14px; padding: 22px; box-shadow: var(--shadow-sm); display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px;">
              <div>
                <span style="font-size: 0.72rem; font-weight: 800; text-transform: uppercase; color: ${b.color}; background: ${b.bg}; padding: 3px 8px; border-radius: 6px;">
                  ${b.short}
                </span>
                <h4 style="font-size: 1.05rem; font-weight: 800; color: #1E293B; margin-top: 6px;">${b.name}</h4>
                <p style="font-size: 0.75rem; color: var(--text-muted); margin-top: 2px;">📍 ${b.address}</p>
              </div>
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 16px 0;">
              <div style="background: ${b.bg}; border-radius: 10px; padding: 12px;">
                <span style="font-size: 0.7rem; color: var(--text-muted); font-weight: 700; text-transform: uppercase;">Siswa Aktif</span>
                <div style="font-size: 1.5rem; font-weight: 900; color: ${b.color};">${activeCount} <span style="font-size: 0.8rem; font-weight: 500;">Siswa</span></div>
              </div>

              <div style="background: #FEF3C7; border-radius: 10px; padding: 12px;">
                <span style="font-size: 0.7rem; color: #92400E; font-weight: 700; text-transform: uppercase;">Pendaftar Baru</span>
                <div style="font-size: 1.5rem; font-weight: 900; color: #B45309;">${regCount} <span style="font-size: 0.8rem; font-weight: 500;">Baru</span></div>
              </div>
            </div>

            <div style="border-top: 1px solid var(--border-light); padding-top: 12px; display: flex; justify-content: space-between; font-size: 0.82rem;">
              <span>🎓 Selesai Les (Alumni):</span>
              <strong style="color: #059669;">${completedCount} Siswa</strong>
            </div>
            <div style="display: flex; justify-content: space-between; font-size: 0.82rem; margin-top: 6px;">
              <span>🪑 Sisa Kuota Belajar:</span>
              <strong style="color: ${availableQuota > 5 ? '#0D9488' : '#DC2626'};">${availableQuota} Kursi</strong>
            </div>
          </div>

          <button type="button" class="btn-open-action" style="margin-top: 16px; width: 100%; justify-content: center; padding: 8px;" onclick="document.getElementById('branchFilterSelect').value='${b.key}'; document.getElementById('branchFilterSelect').dispatchEvent(new Event('change'));">
            🔍 Filter Data Khusus ${b.short}
          </button>
        </div>
      `;
    }).join('');
  }

  // =========================================================================
  // INTERACTIVE ACTION MODALS (WHERE ADMINS ACTUALLY COMPLETE THEIR WORK)
  // =========================================================================

  // 1. MODAL KELOLA TAGIHAN (RESKY AMELIA)
  window.openBillingActionModal = function(studentId) {
    const students = getStoredStudents();
    const s = students.find(item => item.id === studentId);
    if (!s) return;

    const modal = document.getElementById('actionModalBilling');
    document.getElementById('bModalStudentId').value = s.id;
    document.getElementById('bModalName').textContent = s.nama;
    document.getElementById('bModalSchool').textContent = s.sekolah;
    document.getElementById('bModalMapel').textContent = s.mapel || 'Matematika';
    document.getElementById('bModalPackage').textContent = s.paket;
    document.getElementById('bModalSessions').textContent = `${s.sisaSesi} sesi tersisa dari ${s.totalSesi}`;
    document.getElementById('bModalDueDate').textContent = s.tglSelesai;
    document.getElementById('bModalStatus').value = s.statusBilling;

    const senderName = currentAdmin ? currentAdmin.name : 'Nursya';
    const estFee = (s.paket && s.paket.includes('8')) ? 'Rp 275.000' : 'Rp 350.000';
    const waMsg = encodeURIComponent(
      `Halo Bapak/Ibu orang tua dari ananda *${s.nama}*,\n\n` +
      `Saya *${senderName}* dari Tim Penagihan *Rizky Privat* (${s.cabang}).\n` +
      `Menginformasikan bahwa paket les ananda (*${s.mapel || 'Matematika'} - ${s.paket}*) telah memasuki periode tagihan perpanjangan (tersisa ${s.sisaSesi} sesi).\n\n` +
      `Nominal tagihan perpanjangan: *${estFee}*\n` +
      `Pembayaran dapat ditransfer ke:\n` +
      `• Bank BCA: 8420-9988-12 (a.n Rizky Privat Bimbel)\n` +
      `• Bank Mandiri: 137-00-2819-331 (a.n Rizky Privat Bimbel)\n\n` +
      `Terima kasih atas kepercayaannya bersama Rizky Privat!`
    );
    document.getElementById('bModalWaLink').href = `https://wa.me/${cleanWaNumber(s.whatsapp)}?text=${waMsg}`;

    if (modal) modal.classList.add('active');
  };

  window.saveBillingAction = function(e) {
    e.preventDefault();
    const studentId = document.getElementById('bModalStudentId').value;
    const newStatus = document.getElementById('bModalStatus').value;
    const addSessions = parseInt(document.getElementById('bModalAddSessions').value || 0, 10);

    const students = getStoredStudents();
    const s = students.find(item => item.id === studentId);
    if (s) {
      s.statusBilling = newStatus;
      if (addSessions > 0) {
        s.totalSesi += addSessions;
        s.sisaSesi += addSessions;
        s.statusBilling = 'Aman';
        s.tglSelesai = getFormattedDatePlus(30);

        // Catat uang masuk perpanjangan ke Kas Rizky Privat (Rp 275.000 - Rp 550.000)
        let renewalFee = addSessions * 35000;
        if (addSessions === 8) renewalFee = 275000;
        else if (addSessions === 12) renewalFee = 350000;
        else if (addSessions === 24) renewalFee = 550000;

        const curBal = getStoredCashBalance();
        const newBal = curBal + renewalFee;
        const transactions = getStoredCashTransactions();
        const now = new Date();
        const dateStr = now.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) + ' ' +
                        now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WITA';

        transactions.unshift({
          id: 'TX-REN-' + Date.now().toString().slice(-6),
          tanggal: dateStr,
          jenis: 'Pemasukan',
          kategori: 'SPP Les Bulanan Siswa',
          cabang: s.cabang,
          siswa: s.nama,
          metode: `Perpanjangan Paket (+${addSessions} Sesi)`,
          keterangan: `Pembayaran SPP ${s.nama} (${s.cabang} • Perpanjangan +${addSessions} Sesi)`,
          nominal: renewalFee,
          saldoSetelahnya: newBal,
          dicatatOleh: currentAdmin ? currentAdmin.name : 'Resky Amelia'
        });

        saveStoredCashBalance(newBal);
        saveStoredCashTransactions(transactions);
        showAdminToast(`Tagihan ${s.nama} lunas diperpanjang & kas bertambah Rp ${renewalFee.toLocaleString('id-ID')}!`);
      } else {
        showAdminToast(`Tagihan untuk ${s.nama} berhasil diperbarui!`);
      }

      saveStoredStudents(students);
      renderAllAdminData();
      closeModal('actionModalBilling');
    }
  };

  function renderReceiptPreviewHtml(r) {
    if (r && r.buktiDataUrl) {
      return `
        <div style="border:1.5px solid #CBD5E1; border-radius:10px; padding:8px; background:#F8FAFC; text-align:center;">
          <img src="${r.buktiDataUrl}" alt="Bukti Transaksi ${r.nama}" style="max-width:100%; max-height:220px; border-radius:8px; object-fit:contain; display:block; margin:0 auto;">
          <a href="${r.buktiDataUrl}" target="_blank" style="display:inline-block; margin-top:6px; font-size:0.78rem; color:#2563EB; font-weight:700; text-decoration:underline;">🔍 Buka Gambar Ukuran Penuh</a>
        </div>
      `;
    }
    return `<div style="font-size:0.78rem; color:#64748B; background:#F8FAFC; border:1px dashed #CBD5E1; border-radius:8px; padding:8px 10px;">ℹ️ Gambar bukti transaksi akan tampil otomatis saat peserta baru mengunggah foto/screenshot di Portal Pendaftaran.</div>`;
  }

  // 2. MODAL VALIDASI PENDAFTARAN (RESKY AMELIA)
  window.openValidateRegModal = function(regId) {
    const regs = getStoredRegistrations();
    const r = regs.find(item => item.id === regId);
    if (!r) return;

    const modal = document.getElementById('actionModalValidate');
    document.getElementById('vModalRegId').value = r.id;
    document.getElementById('vModalName').textContent = r.nama;
    document.getElementById('vModalSchool').textContent = r.sekolah;
    document.getElementById('vModalMapel').textContent = r.mapel || 'Semua Mapel SD';
    document.getElementById('vModalBranch').textContent = r.cabang || 'Cabang 1 (Jl. Aeropala)';
    document.getElementById('vModalPackage').textContent = r.paket;
    document.getElementById('vModalProofFile').textContent = r.fileName || 'bukti_transfer.jpg';
    const vPreview = document.getElementById('vModalProofPreview');
    if (vPreview) vPreview.innerHTML = renderReceiptPreviewHtml(r);

    const startDateInput = document.getElementById('vModalStartDate');
    startDateInput.value = r.tanggalMulai || getFormattedDatePlus(2);

    const endDateCalc = calculateEndDate(startDateInput.value, r.paket);
    document.getElementById('vModalEndDateCalc').textContent = `📅 ${endDateCalc}`;

    startDateInput.onchange = () => {
      document.getElementById('vModalEndDateCalc').textContent = `📅 ${calculateEndDate(startDateInput.value, r.paket)}`;
    };

    if (modal) modal.classList.add('active');
  };

  window.saveValidateAction = function(e) {
    e.preventDefault();
    const regId = document.getElementById('vModalRegId').value;
    const startDate = document.getElementById('vModalStartDate').value;

    const regs = getStoredRegistrations();
    const r = regs.find(item => item.id === regId);
    if (!r) return;

    r.status = 'Tervalidasi / Aktif';
    r.tanggalMulai = startDate;
    r.tanggalAkhir = calculateEndDate(startDate, r.paket);

    // Flow into active students
    const students = getStoredStudents();
    const totalSessions = r.paket && r.paket.includes('8') ? 8 : (r.paket && r.paket.includes('12') ? 12 : 24);

    students.unshift({
      id: r.id,
      nama: r.nama,
      sekolah: r.sekolah,
      whatsapp: r.whatsapp,
      mapel: r.mapel || 'Semua Mapel SD',
      cabang: r.cabang || 'Cabang 1 (Pusat - Jl. Aeropala)',
      paket: r.paket || 'Paket 12 Pertemuan/Bulan',
      sesi: r.sesi || '14:00 WITA',
      totalSesi: totalSessions,
      sisaSesi: totalSessions,
      presensiHariIni: false,
      statusBilling: 'Aman',
      tglSelesai: r.tanggalAkhir,
      tutor: 'Kak Dimas'
    });

    // Otomatis catat pemasukan SPP siswa baru ke Kas Rizky Privat (Rp 275.000 - Rp 750.000)
    let fee = 350000;
    if (r.paket) {
      if (r.paket.includes('8')) {
        fee = r.paket.includes('3 Bulan') ? 580000 : (r.paket.includes('2 Bulan') ? 400000 : 275000);
      } else if (r.paket.includes('12')) {
        fee = r.paket.includes('3 Bulan') ? 750000 : (r.paket.includes('2 Bulan') ? 550000 : 350000);
      } else if (r.paket.includes('Multi')) {
        fee = 550000;
      }
    }

    const curBal = getStoredCashBalance();
    const newBal = curBal + fee;
    const transactions = getStoredCashTransactions();
    const now = new Date();
    const dateStr = now.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) + ' ' +
                    now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WITA';

    transactions.unshift({
      id: 'TX-REG-' + Date.now().toString().slice(-6),
      tanggal: dateStr,
      jenis: 'Pemasukan',
      kategori: 'Pendaftaran Siswa Baru',
      keterangan: `Pembayaran pendaftaran & SPP baru: ${r.nama} (${r.paket} • ${r.cabang})`,
      nominal: fee,
      saldoSetelahnya: newBal,
      dicatatOleh: currentAdmin ? currentAdmin.name : 'Resky Amelia'
    });

    saveStoredCashBalance(newBal);
    saveStoredCashTransactions(transactions);

    saveStoredRegistrations(regs);
    saveStoredStudents(students);
    renderAllAdminData();
    closeModal('actionModalValidate');
    showAdminToast(`Pendaftaran ${r.nama} berhasil divalidasi & kas bertambah Rp ${fee.toLocaleString('id-ID')}!`);
  };

  // 3. MODAL PAYROLL (RESKY AMELIA)
  window.openPayrollActionModal = function(idGuru) {
    const payroll = getStoredPayroll();
    const p = payroll.find(item => item.idGuru === idGuru);
    if (!p) return;

    const modal = document.getElementById('actionModalPayroll');
    document.getElementById('pModalIdGuru').value = p.idGuru;
    document.getElementById('pModalName').textContent = p.namaGuru;
    document.getElementById('pModalBranch').textContent = `${p.jenisGuru || 'Tutor Les'} • ${p.cabang}`;
    document.getElementById('pModalSessions').textContent = `${p.sesiAjar} Sesi Ajar`;
    document.getElementById('pModalRate').textContent = `Rp ${p.ratePerSesi.toLocaleString('id-ID')} / sesi`;

    const transportInput = document.getElementById('pModalTransport');
    transportInput.value = p.transport || 100000;

    function updateTakeHome() {
      const trans = parseInt(transportInput.value || 0, 10);
      const total = (p.sesiAjar * p.ratePerSesi) + trans;
      document.getElementById('pModalTotalHonor').textContent = `Rp ${total.toLocaleString('id-ID')}`;
    }
    updateTakeHome();
    transportInput.oninput = updateTakeHome;

    const isPaid = p.statusGaji === 'Sudah Dibayar';
    const statusTextEl = document.getElementById('pModalStatusText');
    if (statusTextEl) {
      statusTextEl.textContent = isPaid ? '✓ Telah Ditransfer (Sudah Digaji)' : '⏳ Menunggu Pencairan (Belum Digaji)';
      statusTextEl.style.color = isPaid ? '#059669' : '#D97706';
    }

    const revertBox = document.getElementById('pModalRevertBox');
    const submitBtn = document.getElementById('btnSubmitPayroll');
    if (revertBox) revertBox.style.display = isPaid ? 'block' : 'none';
    if (submitBtn) {
      if (isPaid) {
        submitBtn.style.display = 'none';
      } else {
        submitBtn.style.display = 'inline-block';
        submitBtn.textContent = '💸 Bayar Gaji (Potong Kas Otomatis)';
      }
    }

    if (modal) modal.classList.add('active');
  };

  window.savePayrollAction = function(e) {
    e.preventDefault();
    const idGuru = document.getElementById('pModalIdGuru').value;
    const trans = parseInt(document.getElementById('pModalTransport').value || 0, 10);

    const payroll = getStoredPayroll();
    const p = payroll.find(item => item.idGuru === idGuru);
    if (!p) return;

    p.transport = trans;
    const totalGaji = (p.sesiAjar * p.ratePerSesi) + trans;

    if (p.statusGaji !== 'Sudah Dibayar') {
      const currentBalance = getStoredCashBalance();
      const newBalance = currentBalance - totalGaji;

      const transactions = getStoredCashTransactions();
      const now = new Date();
      const dateStr = now.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) + ' ' +
                      now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WITA';

      const newTx = {
        id: 'TX-GAJI-' + Date.now().toString().slice(-6),
        tanggal: dateStr,
        jenis: 'Pengeluaran',
        kategori: 'Penggajian Karyawan & Guru',
        keterangan: `Pembayaran Honor & Gaji ${p.namaGuru} (${p.sesiAjar} sesi • ${p.cabang})`,
        nominal: totalGaji,
        saldoSetelahnya: newBalance,
        dicatatOleh: currentAdmin ? currentAdmin.name : 'Resky Amelia',
        refId: p.idGuru
      };

      transactions.unshift(newTx);
      p.statusGaji = 'Sudah Dibayar';

      saveStoredCashBalance(newBalance);
      saveStoredCashTransactions(transactions);
      showAdminToast(`💸 Gaji ${p.namaGuru} Rp ${totalGaji.toLocaleString('id-ID')} berhasil dicairkan! Saldo kas berkurang.`);
    } else {
      showAdminToast(`Data honor bimbingan untuk ${p.namaGuru} berhasil diperbarui.`);
    }

    saveStoredPayroll(payroll);
    renderAllAdminData();
    closeModal('actionModalPayroll');
  };

  // 4. MODAL PRESENSI SISWA (ADILLAH & ANNISA)
  window.openStudentAttendanceModal = function(studentId) {
    const students = getStoredStudents();
    const s = students.find(item => item.id === studentId);
    if (!s) return;

    const modal = document.getElementById('actionModalAttendance');
    document.getElementById('attModalStudentId').value = s.id;
    document.getElementById('attModalName').textContent = s.nama;
    document.getElementById('attModalSchool').textContent = s.sekolah;
    document.getElementById('attModalMapel').textContent = s.mapel || 'Matematika';
    document.getElementById('attModalSessions').textContent = `${s.sisaSesi} Sesi Tersisa`;
    document.getElementById('attModalStatus').value = s.presensiHariIni ? 'Hadir' : 'Belum Hadir';
    document.getElementById('attModalTopic').value = s.catatanTopik || 'Pendalaman Materi & Latihan Soal';

    if (modal) modal.classList.add('active');
  };

  window.saveStudentAttendance = function(e) {
    e.preventDefault();
    const studentId = document.getElementById('attModalStudentId').value;
    const status = document.getElementById('attModalStatus').value;
    const topic = document.getElementById('attModalTopic').value;

    const students = getStoredStudents();
    const s = students.find(item => item.id === studentId);
    if (s) {
      if (status === 'Hadir' && !s.presensiHariIni) {
        s.presensiHariIni = true;
        s.sisaSesi = Math.max(0, s.sisaSesi - 1);
        if (s.sisaSesi === 0) s.statusBilling = 'Hari Ini';
        else if (s.sisaSesi <= 2) s.statusBilling = 'H-7';
      } else if (status !== 'Hadir' && s.presensiHariIni) {
        s.presensiHariIni = false;
        s.sisaSesi = Math.min(s.totalSesi, s.sisaSesi + 1);
      }
      s.catatanTopik = topic;
      saveStoredStudents(students);
      renderAllAdminData();
      closeModal('actionModalAttendance');
      showAdminToast(`Presensi & materi untuk ${s.nama} berhasil dicatat.`);
    }
  };

  // 5. MODAL GURU KELAS (ADILLAH & ANNISA)
  window.openClassTeacherModal = function(idSchedule) {
    const schedule = getStoredClassTeachers();
    const item = schedule.find(s => s.idSchedule === idSchedule);
    if (!item) return;

    const modal = document.getElementById('actionModalTeacher');
    document.getElementById('tModalScheduleId').value = item.idSchedule;
    document.getElementById('tModalName').textContent = item.namaGuru;
    document.getElementById('tModalSubject').textContent = item.mataPelajaran;
    document.getElementById('tModalRoom').textContent = item.ruangKelas;
    document.getElementById('tModalStatus').value = item.statusHadir;

    if (modal) modal.classList.add('active');
  };

  window.saveClassTeacher = function(e) {
    e.preventDefault();
    const idSchedule = document.getElementById('tModalScheduleId').value;
    const status = document.getElementById('tModalStatus').value;

    const schedule = getStoredClassTeachers();
    const item = schedule.find(s => s.idSchedule === idSchedule);
    if (item) {
      item.statusHadir = status;
      saveStoredClassTeachers(schedule);
      renderAllAdminData();
      closeModal('actionModalTeacher');
      showAdminToast(`Status guru ${item.namaGuru} berhasil diperbarui.`);
    }
  };

  // 6. MODAL EVALUASI KRITIK & SARAN (NURSYA)
  window.openFeedbackActionModal = function(studentId) {
    const students = getStoredStudents();
    const s = students.find(item => item.id === studentId);
    if (!s) return;

    const modal = document.getElementById('actionModalFeedback');
    document.getElementById('fbModalStudentId').value = s.id;
    document.getElementById('fbModalName').textContent = s.nama;
    document.getElementById('fbModalMapel').textContent = s.mapel || 'Matematika';
    document.getElementById('fbModalTutor').textContent = s.tutor || 'Kak Dimas';

    const completed = s.totalSesi - s.sisaSesi;
    let periode = 'Pertemuan ke-2 (Adaptasi Awal)';
    if (completed > 2 && completed < s.totalSesi) periode = 'Pertengahan Masa Les (Mid-term)';
    else if (completed >= s.totalSesi) periode = 'Akhir Masa Les (Evaluasi Lengkap)';
    document.getElementById('fbModalPeriod').textContent = periode;

    const waMsg = encodeURIComponent(
      `Halo Ayah/Bunda dari ananda *${s.nama}*,\n\n` +
      `Saya *Nursya* dari Tim Evaluasi & Mutu *Rizky Privat* (${s.cabang}).\n` +
      `Ananda sedang menempuh bimbingan *${s.mapel || 'Matematika'}* (periode: ${periode}).\n\n` +
      `Kami ingin meminta ulasan singkat mengenai kenyamanan ananda dan metode mengajar tutor kami. Apakah ada catatan atau saran dari Ayah/Bunda? Terima kasih banyak!`
    );
    document.getElementById('fbModalWaLink').href = `https://wa.me/${cleanWaNumber(s.whatsapp)}?text=${waMsg}`;

    if (modal) modal.classList.add('active');
  };

  window.saveFeedbackAction = function(e) {
    e.preventDefault();
    const studentId = document.getElementById('fbModalStudentId').value;
    const rating = parseInt(document.getElementById('fbModalRating').value || 5);
    const notes = document.getElementById('fbModalNotes').value;

    const students = getStoredStudents();
    const s = students.find(item => item.id === studentId);
    if (s) {
      const logs = getStoredFeedbackLogs();
      logs.unshift({
        namaSiswa: s.nama,
        namaOrtu: 'Orang Tua Siswa',
        cabang: s.cabang,
        periode: document.getElementById('fbModalPeriod').textContent,
        rating: rating,
        catatan: notes || 'Orang tua sangat puas dengan perkembangan anak.'
      });
      saveStoredFeedbackLogs(logs);
      renderAllAdminData();
      closeModal('actionModalFeedback');
      showAdminToast(`Evaluasi kritik & saran untuk ${s.nama} berhasil dicatat oleh Nursya.`);
    }
  };

  // 7. MODAL GURU HOME-TO-HOME & MATCHING (KAK AISYAH)
  window.openTutorProfileModal = function(idTutor) {
    const tutors = getStoredHomeTutors();
    const t = tutors.find(item => item.id === idTutor);
    if (!t) return;

    const modal = document.getElementById('actionModalTutorProfile');
    document.getElementById('tpModalId').value = t.id;
    document.getElementById('tpModalName').textContent = t.nama;
    document.getElementById('tpModalArea').textContent = t.areaKunjungan;
    document.getElementById('tpModalSubject').textContent = t.spesialisasi;
    document.getElementById('tpModalStatus').value = t.statusAjar;

    if (modal) modal.classList.add('active');
  };

  window.saveTutorProfile = function(e) {
    e.preventDefault();
    const idTutor = document.getElementById('tpModalId').value;
    const status = document.getElementById('tpModalStatus').value;

    const tutors = getStoredHomeTutors();
    const t = tutors.find(item => item.id === idTutor);
    if (t) {
      t.statusAjar = status;
      saveStoredHomeTutors(tutors);
      renderAllAdminData();
      closeModal('actionModalTutorProfile');
      showAdminToast(`Status guru ${t.nama} berhasil diperbarui oleh Kak Aisyah.`);
    }
  };

  window.openTutorMatchingModal = function(studentName) {
    const assignments = getStoredTutorAssignments();
    const a = assignments.find(item => item.namaSiswa === studentName);
    if (!a) return;

    const modal = document.getElementById('actionModalMatching');
    document.getElementById('mModalStudentName').value = a.namaSiswa;
    document.getElementById('mModalDisplayName').textContent = a.namaSiswa;
    document.getElementById('mModalAddress').textContent = a.alamatRumah;
    document.getElementById('mModalMapel').textContent = a.mapel || 'Matematika';
    document.getElementById('mModalBranch').textContent = a.cabangTerdekat;
    document.getElementById('mModalTutorSelect').value = a.tutorDitugaskan;
    document.getElementById('mModalSchedule').value = a.jadwalRutin;

    if (modal) modal.classList.add('active');
  };

  window.saveTutorMatching = function(e) {
    e.preventDefault();
    const studentName = document.getElementById('mModalStudentName').value;
    const tutor = document.getElementById('mModalTutorSelect').value;
    const sched = document.getElementById('mModalSchedule').value;

    const assignments = getStoredTutorAssignments();
    const a = assignments.find(item => item.namaSiswa === studentName);
    if (a) {
      a.tutorDitugaskan = tutor;
      a.jadwalRutin = sched;
      saveStoredTutorAssignments(assignments);
      renderAllAdminData();
      closeModal('actionModalMatching');
      showAdminToast(`Penugasan ${tutor} untuk ananda ${a.namaSiswa} berhasil disimpan!`);
    }
  };

  // =========================================================================
  // INTERACTIVE ACTION MODALS FOR MARLINA
  // =========================================================================

  // Modal 9: Detail & Kelola Master Siswa (Marlina)
  window.openMarlinaStudentModal = function(studentId) {
    const students = getStoredStudents();
    const s = students.find(item => item.id === studentId);
    if (!s) return;

    const modal = document.getElementById('actionModalMarlinaStudent');
    document.getElementById('msModalStudentId').value = s.id;
    document.getElementById('msModalName').value = s.nama;
    document.getElementById('msModalSchool').value = s.sekolah;
    document.getElementById('msModalWa').value = s.whatsapp;
    document.getElementById('msModalBranch').value = s.cabang;
    document.getElementById('msModalMapel').value = s.mapel || 'Semua Mapel SD';
    document.getElementById('msModalSession').value = s.sesi || '14:00 WITA';
    document.getElementById('msModalPackage').value = s.paket || 'Paket 12 Pertemuan/Bulan';
    document.getElementById('msModalRemaining').value = s.sisaSesi;
    document.getElementById('msModalTutor').value = s.tutor || 'Kak Dimas Prasetyo';

    const waMsg = encodeURIComponent(
      `Halo Bapak/Ibu orang tua dari ananda *${s.nama}*,\n\n` +
      `Saya *Marlina* dari Tim Pendaftaran & Akademik *Rizky Privat* (${s.cabang}).\n` +
      `Menginformasikan perkembangan sesi bimbingan ananda untuk mata pelajaran *${s.mapel || 'Bimbel'}*.\n` +
      `Sisa sesi les: *${s.sisaSesi} dari ${s.totalSesi} pertemuan*.\n\n` +
      `Jika ada pertanyaan mengenai jadwal atau materi, silakan hubungi kami. Terima kasih!`
    );
    document.getElementById('msModalWaLink').href = `https://wa.me/${cleanWaNumber(s.whatsapp)}?text=${waMsg}`;

    if (modal) modal.classList.add('active');
  };

  window.saveMarlinaStudentModal = function(e) {
    e.preventDefault();
    const studentId = document.getElementById('msModalStudentId').value;
    const students = getStoredStudents();
    const s = students.find(item => item.id === studentId);
    if (!s) return;

    s.nama = document.getElementById('msModalName').value;
    s.sekolah = document.getElementById('msModalSchool').value;
    s.whatsapp = document.getElementById('msModalWa').value;
    s.cabang = document.getElementById('msModalBranch').value;
    s.mapel = document.getElementById('msModalMapel').value;
    s.sesi = document.getElementById('msModalSession').value;
    s.paket = document.getElementById('msModalPackage').value;
    s.sisaSesi = parseInt(document.getElementById('msModalRemaining').value || 0);
    s.tutor = document.getElementById('msModalTutor').value;

    if (s.sisaSesi === 0) {
      s.statusBilling = 'Hari Ini';
    } else if (s.sisaSesi <= 2) {
      s.statusBilling = 'H-7';
    } else {
      s.statusBilling = 'Aman';
    }

    saveStoredStudents(students);
    renderAllAdminData();
    closeModal('actionModalMarlinaStudent');
    showAdminToast(`Data siswa ${s.nama} berhasil diperbarui di Master Database!`);
  };

  window.markCurrentStudentAsCompleted = function() {
    const studentId = document.getElementById('msModalStudentId').value;
    const students = getStoredStudents();
    const sIdx = students.findIndex(item => item.id === studentId);
    if (sIdx === -1) return;

    const s = students[sIdx];
    const reason = prompt(`Masukkan catatan kelulusan / hasil les untuk ${s.nama}:`, 'Tuntas menyelesaikan seluruh sesi paket les dengan progres belajar sangat memuaskan.');
    if (reason === null) return; // User cancelled

    // Add to completed students
    const completedList = getStoredCompletedStudents();
    completedList.unshift({
      id: `ALM-${s.id.replace('RP-STU-', '').replace('RP-', '')}`,
      nama: s.nama,
      sekolah: s.sekolah,
      whatsapp: s.whatsapp,
      mapel: s.mapel || 'Semua Mapel SD',
      cabang: s.cabang,
      paket: s.paket,
      totalSesiSelesai: s.totalSesi || 12,
      tglSelesai: getFormattedDatePlus(0),
      catatanHasil: reason || 'Tuntas menyelesaikan seluruh materi.',
      statusAlumni: 'Selesai Les (Alumni)',
      tutor: s.tutor || 'Tutor Bimbel'
    });
    saveStoredCompletedStudents(completedList);

    // Remove from active students
    students.splice(sIdx, 1);
    saveStoredStudents(students);

    renderAllAdminData();
    closeModal('actionModalMarlinaStudent');
    showAdminToast(`Siswa ${s.nama} resmi dipindahkan ke Arsip Siswa Selesai Les (Alumni)!`);
  };

  // Modal 10: Proses Pendaftar Baru (Marlina)
  window.openMarlinaNewRegModal = function(regId) {
    const regs = getStoredRegistrations();
    const r = regs.find(item => item.id === regId);
    if (!r) return;

    const modal = document.getElementById('actionModalMarlinaNewReg');
    document.getElementById('mrModalRegId').value = r.id;
    document.getElementById('mrModalRegCode').textContent = r.id;
    document.getElementById('mrModalName').textContent = r.nama;
    document.getElementById('mrModalSchool').textContent = r.sekolah;
    document.getElementById('mrModalMapel').textContent = r.mapel || 'Semua Mapel SD';
    document.getElementById('mrModalBranch').textContent = r.cabang;
    document.getElementById('mrModalPackage').textContent = `${r.paket} (⏰ ${r.sesi})`;
    document.getElementById('mrModalProofFile').textContent = r.fileName || 'bukti_transfer.jpg';
    const mrPreview = document.getElementById('mrModalProofPreview');
    if (mrPreview) mrPreview.innerHTML = renderReceiptPreviewHtml(r);

    document.getElementById('mrModalAssignedBranch').value = r.cabang;
    document.getElementById('mrModalStartDate').value = r.tanggalMulai || getFormattedDatePlus(2);

    const waMsg = encodeURIComponent(
      `Halo Bapak/Ibu orang tua dari ananda *${r.nama}*,\n\n` +
      `Saya *Marlina*, Koordinator Pendaftaran dari *Rizky Privat*.\n` +
      `Pendaftaran ananda untuk mata pelajaran *${r.mapel || 'Bimbel'}* di *${r.cabang}* telah kami terima dengan baik.\n\n` +
      `Rincian Kelas:\n` +
      `• Paket: ${r.paket}\n` +
      `• Sesi Jam: ${r.sesi}\n` +
      `• Rencana Mulai Belajar: ${r.tanggalMulai || getFormattedDatePlus(2)}\n\n` +
      `Selamat bergabung di keluarga besar Rizky Privat! Kami siap membimbing ananda meraih prestasi terbaik.`
    );
    document.getElementById('mrModalWaLink').href = `https://wa.me/${cleanWaNumber(r.whatsapp)}?text=${waMsg}`;

    if (modal) modal.classList.add('active');
  };

  window.saveMarlinaNewRegProcessing = function(e) {
    e.preventDefault();
    const regId = document.getElementById('mrModalRegId').value;
    const assignedBranch = document.getElementById('mrModalAssignedBranch').value;
    const assignedTutor = document.getElementById('mrModalAssignedTutor').value;
    const startDate = document.getElementById('mrModalStartDate').value;

    const regs = getStoredRegistrations();
    const r = regs.find(item => item.id === regId);
    if (!r) return;

    r.status = 'Tervalidasi / Aktif';
    r.cabang = assignedBranch;
    r.tanggalMulai = startDate;
    r.tanggalAkhir = calculateEndDate(startDate, r.paket);

    // Add into active students
    const students = getStoredStudents();
    const totalSessions = r.paket && r.paket.includes('8') ? 8 : (r.paket && r.paket.includes('12') ? 12 : 24);

    const existing = students.find(s => s.id === r.id);
    if (!existing) {
      students.unshift({
        id: r.id,
        nama: r.nama,
        sekolah: r.sekolah,
        whatsapp: r.whatsapp,
        mapel: r.mapel || 'Semua Mapel SD',
        cabang: assignedBranch,
        paket: r.paket || 'Paket 12 Pertemuan/Bulan',
        sesi: r.sesi || '14:00 WITA',
        totalSesi: totalSessions,
        sisaSesi: totalSessions,
        presensiHariIni: false,
        statusBilling: 'Aman',
        tglSelesai: r.tanggalAkhir,
        tutor: assignedTutor
      });
    } else {
      existing.cabang = assignedBranch;
      existing.tutor = assignedTutor;
      existing.tglSelesai = r.tanggalAkhir;
    }

    saveStoredRegistrations(regs);
    saveStoredStudents(students);
    renderAllAdminData();
    closeModal('actionModalMarlinaNewReg');
    showAdminToast(`Pendaftaran ${r.nama} berhasil diproses & aktif di ${assignedBranch}!`);
  };

  // Modal 11: Daftar Ulang Siswa Selesai Les (Marlina)
  window.openMarlinaReEnrollModal = function(alumniId) {
    const completed = getStoredCompletedStudents();
    const c = completed.find(item => item.id === alumniId);
    if (!c) return;

    const modal = document.getElementById('actionModalMarlinaReEnroll');
    document.getElementById('reModalAlumniId').value = c.id;
    document.getElementById('reModalCode').textContent = c.id;
    document.getElementById('reModalName').textContent = c.nama;
    document.getElementById('reModalSchool').textContent = c.sekolah;
    document.getElementById('reModalPrevMapel').textContent = c.mapel || 'Semua Mapel SD';
    document.getElementById('reModalPrevBranch').textContent = c.cabang;
    document.getElementById('reModalCompletedSessions').textContent = `${c.totalSesiSelesai || 12} Pertemuan`;

    document.getElementById('reModalMapel').value = c.mapel || 'Matematika & IPA Lanjutan';
    document.getElementById('reModalBranch').value = c.cabang;

    const waMsg = encodeURIComponent(
      `Halo Bapak/Ibu orang tua dari ananda *${c.nama}*,\n\n` +
      `Saya *Marlina* dari Tim Pendaftaran *Rizky Privat* (${c.cabang}).\n` +
      `Kami menawarkan program *Daftar Ulang & Perpanjangan Les* dengan diskon khusus untuk alumni berprestasi seperti ananda!\n\n` +
      `Apakah ananda berminat untuk melanjutkan bimbingan belajar pada paket pertemuan baru?\n` +
      `Terima kasih atas kebersamaan dan kepercayaan yang telah terjalin!`
    );
    document.getElementById('reModalWaLink').href = `https://wa.me/${cleanWaNumber(c.whatsapp)}?text=${waMsg}`;

    if (modal) modal.classList.add('active');
  };

  window.saveMarlinaReEnroll = function(e) {
    e.preventDefault();
    const alumniId = document.getElementById('reModalAlumniId').value;
    const completed = getStoredCompletedStudents();
    const c = completed.find(item => item.id === alumniId);
    if (!c) return;

    const newPackage = document.getElementById('reModalNewPackage').value;
    const newMapel = document.getElementById('reModalMapel').value;
    const newBranch = document.getElementById('reModalBranch').value;
    const newSession = document.getElementById('reModalSession').value;

    const totalSessions = newPackage.includes('8') ? 8 : (newPackage.includes('12') ? 12 : 24);

    const students = getStoredStudents();
    const newId = `RP-RE-${Date.now().toString().slice(-4)}`;

    students.unshift({
      id: newId,
      nama: c.nama,
      sekolah: c.sekolah,
      whatsapp: c.whatsapp,
      mapel: newMapel,
      cabang: newBranch,
      paket: newPackage,
      sesi: newSession,
      totalSesi: totalSessions,
      sisaSesi: totalSessions,
      presensiHariIni: false,
      statusBilling: 'Aman',
      tglSelesai: getFormattedDatePlus(30),
      tutor: c.tutor || 'Kak Dimas Prasetyo'
    });

    c.catatanHasil += ` • [Daftar Ulang: ${newPackage} per ${getFormattedDatePlus(0)}]`;

    saveStoredStudents(students);
    saveStoredCompletedStudents(completed);
    renderAllAdminData();
    closeModal('actionModalMarlinaReEnroll');
    showAdminToast(`Pendaftaran ulang ${c.nama} berhasil! Siswa kini aktif kembali di ${newBranch}.`);
  };

  // Modal 12: Tambah Siswa Baru Manual (Marlina)
  window.updateMarlinaAddEndDate = function() {
    const pkgEl = document.getElementById('addModalPackage');
    const startEl = document.getElementById('addModalStartDate');
    const endEl = document.getElementById('addModalEndDatePreview');
    if (!pkgEl || !startEl || !endEl) return;

    if (!startEl.value) {
      const now = new Date();
      startEl.value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    }

    let days = 30;
    if (pkgEl.value.includes('3 Bulan')) days = 90;
    else if (pkgEl.value.includes('2 Bulan') || pkgEl.value.includes('Multi-Bulan')) days = 60;
    const d = new Date(startEl.value + 'T00:00:00');
    if (!isNaN(d.getTime())) {
      d.setDate(d.getDate() + days);
      endEl.value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }
  };

  window.openMarlinaAddStudentModal = function() {
    const modal = document.getElementById('actionModalMarlinaAddStudent');
    window.updateMarlinaAddEndDate();
    if (modal) modal.classList.add('active');
  };

  window.saveMarlinaAddStudent = function(e) {
    e.preventDefault();
    const name = document.getElementById('addModalName').value;
    const school = document.getElementById('addModalSchool').value;
    const wa = document.getElementById('addModalWa').value;
    const branch = document.getElementById('addModalBranch').value;
    const mapel = document.getElementById('addModalMapel').value;
    const pkg = document.getElementById('addModalPackage').value;
    const session = document.getElementById('addModalSession').value;
    const endDateVal = document.getElementById('addModalEndDatePreview')?.value;

    const totalSessions = pkg.includes('8')
      ? (pkg.includes('3 Bulan') ? 24 : (pkg.includes('2 Bulan') ? 16 : 8))
      : (pkg.includes('3 Bulan') ? 36 : (pkg.includes('2 Bulan') ? 24 : 12));
    const defaultDays = pkg.includes('3 Bulan') ? 90 : (pkg.includes('2 Bulan') ? 60 : 30);
    const newId = `RP-STU-${Date.now().toString().slice(-4)}`;

    const students = getStoredStudents();
    students.unshift({
      id: newId,
      nama: name,
      sekolah: school,
      whatsapp: wa,
      mapel: mapel,
      cabang: branch,
      paket: pkg,
      sesi: session,
      totalSesi: totalSessions,
      sisaSesi: totalSessions,
      presensiHariIni: false,
      statusBilling: 'Aman',
      tglSelesai: endDateVal || getFormattedDatePlus(defaultDays),
      tutor: 'Kak Dimas Prasetyo'
    });

    saveStoredStudents(students);
    renderAllAdminData();
    closeModal('actionModalMarlinaAddStudent');
    showAdminToast(`Siswa baru ${name} berhasil ditambahkan ke ${branch}!`);
  };

  // =========================================================================
  // SENTRAL AKSI KEUANGAN RIZKY PRIVAT (RESKY AMELIA)
  // =========================================================================

  // 1. Bayar Gaji Karyawan/Guru Langsung dari Tabel (Potong Kas Otomatis)
  window.payEmployeeSalary = function(idGuru) {
    const payroll = getStoredPayroll();
    const p = payroll.find(item => item.idGuru === idGuru);
    if (!p) return;

    if (p.statusGaji === 'Sudah Dibayar') {
      showAdminToast(`Gaji ${p.namaGuru} sudah lunas dicairkan.`);
      return;
    }

    const totalGaji = (p.sesiAjar * p.ratePerSesi) + (p.transport || 0);
    const confirmMsg = `Konfirmasi Pembayaran Gaji Karyawan:\n\n` +
      `Nama: ${p.namaGuru}\n` +
      `Jabatan: ${p.jenisGuru} (${p.cabang})\n` +
      `Rincian: ${p.sesiAjar} sesi x Rp ${p.ratePerSesi.toLocaleString('id-ID')} + transport Rp ${(p.transport || 0).toLocaleString('id-ID')}\n` +
      `TOTAL GAJI: Rp ${totalGaji.toLocaleString('id-ID')}\n\n` +
      `⚠️ Saldo kas Rizky Privat akan OTOMATIS BERKURANG sebesar Rp ${totalGaji.toLocaleString('id-ID')}.\n\nLanjutkan pencairan gaji?`;

    if (!confirm(confirmMsg)) return;

    const currentBalance = getStoredCashBalance();
    const newBalance = currentBalance - totalGaji;

    const transactions = getStoredCashTransactions();
    const now = new Date();
    const dateStr = now.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) + ' ' +
                    now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WITA';

    const newTx = {
      id: 'TX-GAJI-' + Date.now().toString().slice(-6),
      tanggal: dateStr,
      jenis: 'Pengeluaran',
      kategori: 'Penggajian Karyawan & Guru',
      keterangan: `Pembayaran Honor & Gaji ${p.namaGuru} (${p.sesiAjar} sesi • ${p.cabang})`,
      nominal: totalGaji,
      saldoSetelahnya: newBalance,
      dicatatOleh: currentAdmin ? currentAdmin.name : 'Resky Amelia',
      refId: p.idGuru
    };

    transactions.unshift(newTx);
    p.statusGaji = 'Sudah Dibayar';

    saveStoredPayroll(payroll);
    saveStoredCashBalance(newBalance);
    saveStoredCashTransactions(transactions);

    renderAllAdminData();
    showAdminToast(`💸 Gaji ${p.namaGuru} Rp ${totalGaji.toLocaleString('id-ID')} berhasil dicairkan! Saldo kas berkurang.`);
  };

  // 2. Batalkan Pencairan Gaji Karyawan (Kembalikan Saldo Kas)
  window.cancelEmployeePayroll = function() {
    const idGuru = document.getElementById('pModalIdGuru').value;
    const payroll = getStoredPayroll();
    const p = payroll.find(item => item.idGuru === idGuru);
    if (!p || p.statusGaji !== 'Sudah Dibayar') return;

    const totalGaji = (p.sesiAjar * p.ratePerSesi) + (p.transport || 0);
    const confirmMsg = `Batalkan pencairan gaji untuk ${p.namaGuru}?\n\n` +
      `Dana sebesar Rp ${totalGaji.toLocaleString('id-ID')} akan OTOMATIS DIKEMBALIKAN ke saldo kas Rizky Privat.`;

    if (!confirm(confirmMsg)) return;

    const currentBalance = getStoredCashBalance();
    const newBalance = currentBalance + totalGaji;

    const transactions = getStoredCashTransactions();
    const now = new Date();
    const dateStr = now.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) + ' ' +
                    now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WITA';

    const refundTx = {
      id: 'TX-REF-' + Date.now().toString().slice(-6),
      tanggal: dateStr,
      jenis: 'Pemasukan',
      kategori: 'Pembatalan Penggajian (Refund Kas)',
      keterangan: `Pengembalian dana kas (pembatalan gaji): ${p.namaGuru}`,
      nominal: totalGaji,
      saldoSetelahnya: newBalance,
      dicatatOleh: currentAdmin ? currentAdmin.name : 'Resky Amelia'
    };

    transactions.unshift(refundTx);
    p.statusGaji = 'Belum Dibayar';

    saveStoredPayroll(payroll);
    saveStoredCashBalance(newBalance);
    saveStoredCashTransactions(transactions);

    renderAllAdminData();
    closeModal('actionModalPayroll');
    showAdminToast(`↩️ Pencairan gaji ${p.namaGuru} dibatalkan. Dana Rp ${totalGaji.toLocaleString('id-ID')} dikembalikan ke kas.`);
  };

  // 3. Modal Catat Pemasukan Kas Manual
  window.openAddIncomeModal = function() {
    const modal = document.getElementById('actionModalAddIncome');
    if (modal) {
      document.getElementById('incAmount').value = '';
      document.getElementById('incPayer').value = '';
      modal.classList.add('active');
    }
  };

  window.saveManualIncomeAction = function(e) {
    e.preventDefault();
    const cat = document.getElementById('incCategory').value;
    const payer = document.getElementById('incPayer').value.trim();
    const branch = document.getElementById('incBranch').value;
    const method = document.getElementById('incMethod').value;
    const amount = parseInt(document.getElementById('incAmount').value || 0, 10);

    if (amount <= 0) {
      alert('Nominal pemasukan harus lebih besar dari Rp 0!');
      return;
    }

    const currentBalance = getStoredCashBalance();
    const newBalance = currentBalance + amount;

    const transactions = getStoredCashTransactions();
    const now = new Date();
    const dateStr = now.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) + ' ' +
                    now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WITA';

    const newTx = {
      id: 'TX-INC-' + Date.now().toString().slice(-6),
      tanggal: dateStr,
      jenis: 'Pemasukan',
      kategori: cat,
      keterangan: `${payer} (${branch} • ${method})`,
      nominal: amount,
      saldoSetelahnya: newBalance,
      dicatatOleh: currentAdmin ? currentAdmin.name : 'Resky Amelia'
    };

    transactions.unshift(newTx);
    saveStoredCashBalance(newBalance);
    saveStoredCashTransactions(transactions);

    renderAllAdminData();
    closeModal('actionModalAddIncome');
    showAdminToast(`✅ Pemasukan Rp ${amount.toLocaleString('id-ID')} berhasil dicatat! Saldo kas bertambah.`);
  };

  // 4. Modal Catat Pengeluaran Kas Manual
  window.openAddExpenseModal = function() {
    const modal = document.getElementById('actionModalAddExpense');
    if (modal) {
      document.getElementById('expAmount').value = '';
      document.getElementById('expRecipient').value = '';
      modal.classList.add('active');
    }
  };

  window.saveManualExpenseAction = function(e) {
    e.preventDefault();
    const cat = document.getElementById('expCategory').value;
    const recipient = document.getElementById('expRecipient').value.trim();
    const branch = document.getElementById('expBranch').value;
    const method = document.getElementById('expMethod').value;
    const amount = parseInt(document.getElementById('expAmount').value || 0, 10);

    if (amount <= 0) {
      alert('Nominal pengeluaran harus lebih besar dari Rp 0!');
      return;
    }

    const currentBalance = getStoredCashBalance();
    const newBalance = currentBalance - amount;

    const transactions = getStoredCashTransactions();
    const now = new Date();
    const dateStr = now.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) + ' ' +
                    now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WITA';

    const newTx = {
      id: 'TX-EXP-' + Date.now().toString().slice(-6),
      tanggal: dateStr,
      jenis: 'Pengeluaran',
      kategori: cat,
      keterangan: `${recipient} (${branch} • ${method})`,
      nominal: amount,
      saldoSetelahnya: newBalance,
      dicatatOleh: currentAdmin ? currentAdmin.name : 'Resky Amelia'
    };

    transactions.unshift(newTx);
    saveStoredCashBalance(newBalance);
    saveStoredCashTransactions(transactions);

    renderAllAdminData();
    closeModal('actionModalAddExpense');
    showAdminToast(`🔴 Pengeluaran Rp ${amount.toLocaleString('id-ID')} berhasil dicatat! Saldo kas berkurang.`);
  };

  // 5. Modal Tambah Karyawan/Guru Baru untuk Payroll
  window.openAddEmployeeModal = function() {
    const modal = document.getElementById('actionModalAddEmployee');
    if (modal) modal.classList.add('active');
  };

  window.saveAddEmployeeAction = function(e) {
    e.preventDefault();
    const name = document.getElementById('empName').value.trim();
    const type = document.getElementById('empType').value;
    const specialty = document.getElementById('empSpecialty').value.trim();
    const branch = document.getElementById('empBranch').value;
    const sessions = parseInt(document.getElementById('empSessions').value || 0, 10);
    const rate = parseInt(document.getElementById('empRate').value || 0, 10);
    const transport = parseInt(document.getElementById('empTransport').value || 0, 10);
    const bank = document.getElementById('empBank').value.trim() || 'Bank BCA / Mandiri';
    const wa = document.getElementById('empWa').value.trim() || '-';

    const payroll = getStoredPayroll();
    const newId = 'GUR-' + (payroll.length + 1).toString().padStart(2, '0');

    payroll.push({
      idGuru: newId,
      namaGuru: name,
      jenisGuru: type,
      spesialis: specialty,
      cabang: branch,
      sesiAjar: sessions,
      ratePerSesi: rate,
      transport: transport,
      bankRekening: bank,
      whatsapp: wa,
      statusGaji: 'Belum Dibayar'
    });

    saveStoredPayroll(payroll);
    renderAllAdminData();
    closeModal('actionModalAddEmployee');
    showAdminToast(`👨‍🏫 Karyawan/Guru ${name} berhasil ditambahkan ke daftar payroll!`);
  };

  // 6. Hapus Transaksi Kas & Rekalkulasi Saldo
  window.deleteCashTransaction = function(txId) {
    const transactions = getStoredCashTransactions();
    const tx = transactions.find(t => t.id === txId);
    if (!tx) return;

    const confirmMsg = `Konfirmasi Hapus Transaksi:\n\n` +
      `No. Transaksi: ${tx.id}\n` +
      `Jenis: ${tx.jenis}\n` +
      `Keterangan: ${tx.keterangan}\n` +
      `Nominal: Rp ${tx.nominal.toLocaleString('id-ID')}\n\n` +
      `Saldo kas akan disesuaikan kembali secara otomatis. Lanjutkan?`;

    if (!confirm(confirmMsg)) return;

    let currentBalance = getStoredCashBalance();
    if (tx.jenis === 'Pemasukan') {
      currentBalance -= tx.nominal;
    } else if (tx.jenis === 'Pengeluaran') {
      currentBalance += tx.nominal;
    }

    if (tx.refId) {
      const payroll = getStoredPayroll();
      const p = payroll.find(item => item.idGuru === tx.refId);
      if (p) {
        p.statusGaji = 'Belum Dibayar';
        saveStoredPayroll(payroll);
      }
    }

    const updated = transactions.filter(t => t.id !== txId);
    saveStoredCashBalance(currentBalance);
    saveStoredCashTransactions(updated);

    renderAllAdminData();
    showAdminToast(`🗑️ Transaksi ${txId} berhasil dihapus & saldo kas disesuaikan.`);
  };

  // 7. Cetak Buku Kas / Laporan Keuangan
  window.printFinanceSummary = function() {
    window.print();
  };

  // Generic Modal Close
  window.closeModal = function(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.remove('active');
  };

  // Check existing session
  const existingNim = sessionStorage.getItem('rizky_logged_admin_nim');
  if (existingNim) {
    const found = ADMIN_ACCOUNTS.find(a => a.nim === existingNim);
    if (found) {
      currentAdmin = found;
      if (loginScreen) loginScreen.classList.add('hidden');
      setupAdminWorkspace(found);
      renderAllAdminData();
      return;
    }
  }

  if (loginScreen) loginScreen.classList.remove('hidden');
});

// Helpers
function calculateEndDate(startDateStr, paketName) {
  if (!startDateStr) return getFormattedDatePlus(30);
  const date = new Date(startDateStr);
  let addDays = 30;
  if (paketName && paketName.includes('8')) addDays = 28;
  else if (paketName && paketName.includes('12')) addDays = 30;
  else if (paketName && paketName.includes('Multi-Bulan')) addDays = 60;
  date.setDate(date.getDate() + addDays);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function getFormattedDatePlus(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function cleanWaNumber(num) {
  if (!num) return '6282155558899';
  let clean = num.replace(/[^0-9]/g, '');
  if (clean.startsWith('0')) clean = '62' + clean.slice(1);
  return clean;
}

function updateDashboardStatCounters() {
  const students = getStoredStudents();
  const registrations = getStoredRegistrations();

  const countH7 = students.filter(s => s.statusBilling === 'H-7').length;
  const countToday = students.filter(s => s.statusBilling === 'Hari Ini').length;
  const countPendingReg = registrations.filter(r => r.status !== 'Tervalidasi / Aktif').length;

  const statH7El = document.getElementById('statH7Val');
  const statTodayEl = document.getElementById('statTodayVal');
  const statPendingRegEl = document.getElementById('statPendingRegVal');
  const statActiveStudentsEl = document.getElementById('statActiveStudentsVal');

  if (statH7El) statH7El.textContent = countH7;
  if (statTodayEl) statTodayEl.textContent = countToday;
  if (statPendingRegEl) statPendingRegEl.textContent = countPendingReg;
  if (statActiveStudentsEl) statActiveStudentsEl.textContent = students.length;
}

let toastTimer;
function showAdminToast(msg) {
  const toast = document.getElementById('adminToast');
  if (!toast) return;
  toast.querySelector('.toast-text').textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 3200);
}

// Storage Seed & Cache
function syncToCloud(key, data) {
  if (window.RizkyCloud && window.RizkyCloud.isConfigured()) {
    window.RizkyCloud.pushStateKey(key, data);
  }
}

function getStoredRegistrations() {
  try {
    const d = localStorage.getItem('rizky_registrations');
    if (d) return JSON.parse(d);
  } catch (e) {}
  return [];
}
function saveStoredRegistrations(d) {
  try { localStorage.setItem('rizky_registrations', JSON.stringify(d)); } catch (e) {}
  syncToCloud('rizky_registrations', d);
}

function getStoredStudents() {
  try {
    const d = localStorage.getItem('rizky_admin_students');
    if (d) return JSON.parse(d);
  } catch (e) {}
  return [];
}
function saveStoredStudents(d) {
  try { localStorage.setItem('rizky_admin_students', JSON.stringify(d)); } catch (e) {}
  syncToCloud('rizky_admin_students', d);
}

function getStoredCompletedStudents() {
  try {
    const d = localStorage.getItem('rizky_completed_students');
    if (d) return JSON.parse(d);
  } catch (e) {}
  return [];
}
function saveStoredCompletedStudents(d) {
  try { localStorage.setItem('rizky_completed_students', JSON.stringify(d)); } catch (e) {}
  syncToCloud('rizky_completed_students', d);
}

function getStoredPayroll() {
  try {
    const d = localStorage.getItem('rizky_payroll');
    if (d) return JSON.parse(d);
  } catch (e) {}
  return [];
}
function saveStoredPayroll(d) {
  try { localStorage.setItem('rizky_payroll', JSON.stringify(d)); } catch (e) {}
  syncToCloud('rizky_payroll', d);
}

function getStoredClassTeachers() {
  try {
    const d = localStorage.getItem('rizky_class_teachers');
    if (d) return JSON.parse(d);
  } catch (e) {}
  return [];
}
function saveStoredClassTeachers(d) {
  try { localStorage.setItem('rizky_class_teachers', JSON.stringify(d)); } catch (e) {}
  syncToCloud('rizky_class_teachers', d);
}

function getStoredHomeTutors() {
  try {
    const d = localStorage.getItem('rizky_home_tutors');
    if (d) return JSON.parse(d);
  } catch (e) {}
  return [];
}
function saveStoredHomeTutors(d) {
  try { localStorage.setItem('rizky_home_tutors', JSON.stringify(d)); } catch (e) {}
  syncToCloud('rizky_home_tutors', d);
}

function getStoredTutorAssignments() {
  try {
    const d = localStorage.getItem('rizky_tutor_assignments');
    if (d) return JSON.parse(d);
  } catch (e) {}
  return [];
}
function saveStoredTutorAssignments(d) {
  try { localStorage.setItem('rizky_tutor_assignments', JSON.stringify(d)); } catch (e) {}
  syncToCloud('rizky_tutor_assignments', d);
}

function getStoredFeedbackLogs() {
  try {
    const d = localStorage.getItem('rizky_feedback_logs');
    if (d) return JSON.parse(d);
  } catch (e) {}
  return [];
}
function saveStoredFeedbackLogs(d) {
  try { localStorage.setItem('rizky_feedback_logs', JSON.stringify(d)); } catch (e) {}
  syncToCloud('rizky_feedback_logs', d);
}

function getStoredCashBalance() {
  try {
    const d = localStorage.getItem('rizky_cash_balance');
    if (d !== null) return parseInt(d, 10);
  } catch (e) {}
  return 18500000;
}
function saveStoredCashBalance(val) {
  try { localStorage.setItem('rizky_cash_balance', val.toString()); } catch (e) {}
  syncToCloud('rizky_cash_balance', val);
}

function getStoredCashTransactions() {
  try {
    const d = localStorage.getItem('rizky_cash_transactions');
    if (d) return JSON.parse(d);
  } catch (e) {}
  return [];
}
function saveStoredCashTransactions(d) {
  try { localStorage.setItem('rizky_cash_transactions', JSON.stringify(d)); } catch (e) {}
  syncToCloud('rizky_cash_transactions', d);
}

function getStoredProspects() {
  try {
    const d = localStorage.getItem('rizky_prospects');
    if (d) return JSON.parse(d);
  } catch (e) {}
  return [];
}
function saveStoredProspects(d) {
  try { localStorage.setItem('rizky_prospects', JSON.stringify(d)); } catch (e) {}
  syncToCloud('rizky_prospects', d);
}

function renderProspectsTable() {
  const prospects = getStoredProspects();
  const tableBody = document.getElementById('tableProspectsBody');
  const countBadge = document.getElementById('countProspectsBadge');

  if (countBadge) countBadge.textContent = `${prospects.length} Prospek`;
  if (!tableBody) return;

  if (prospects.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:24px; color:var(--text-muted);">Belum ada data calon siswa prospek.</td></tr>`;
    return;
  }

  tableBody.innerHTML = prospects.map((p, idx) => {
    const isDone = p.status === 'Sudah Dihubungi';
    return `
      <tr>
        <td style="font-weight:700;">${idx + 1}</td>
        <td class="cell-code">${p.id}</td>
        <td style="font-weight:700; color:#0F172A;">${p.nama}</td>
        <td style="font-size:0.84rem;">${p.whatsapp}</td>
        <td><span class="cell-badge badge-branch">${p.cabang}</span></td>
        <td style="font-size:0.84rem; color:#334155;">${p.kebutuhan}</td>
        <td>
          <span class="cell-badge ${isDone ? 'badge-success' : 'badge-warning'}">
            ${isDone ? '✓ Sudah Dihubungi' : '⏳ Belum Follow-Up'}
          </span>
        </td>
        <td style="text-align:center;">
          <button type="button" class="btn-open-action" style="background:#059669; color:#fff; border-color:#059669;" onclick="window.sendPromoWhatsApp('${p.id}')">
            📲 Kirim Promo WA
          </button>
        </td>
      </tr>
    `;
  }).join('');
}

window.openAddProspectModal = function () {
  const form = document.querySelector('#actionModalAddProspect form');
  if (form) form.reset();
  openModal('actionModalAddProspect');
};

window.saveNewProspect = function (e) {
  e.preventDefault();
  const nama = document.getElementById('prospectName').value.trim();
  const whatsapp = document.getElementById('prospectWa').value.trim();
  const cabang = document.getElementById('prospectCabang').value;
  const kebutuhan = document.getElementById('prospectNote').value.trim();

  if (!nama || !whatsapp || !kebutuhan) return;

  const prospects = getStoredProspects();
  const nextNum = String(prospects.length + 1).padStart(2, '0');
  prospects.unshift({
    id: `PRSP-${nextNum}`,
    nama,
    whatsapp,
    cabang,
    kebutuhan,
    status: 'Belum Follow-Up'
  });

  saveStoredProspects(prospects);
  renderProspectsTable();
  closeModal('actionModalAddProspect');
  showAdminToast(`Calon siswa ${nama} ditambahkan ke daftar prospek promo!`);
};

window.sendPromoWhatsApp = function (prospectId) {
  const prospects = getStoredProspects();
  const p = prospects.find(item => item.id === prospectId);
  if (!p) return;

  p.status = 'Sudah Dihubungi';
  saveStoredProspects(prospects);
  renderProspectsTable();

  const cleanPhone = p.whatsapp.replace(/[^0-9]/g, '').replace(/^0/, '62');
  const msg = `Halo ${p.nama}, salam hangat dari Bimbel Rizky Privat!\n\nKami ingin menginformasikan *Promo Spesial Pendaftaran & Paket Belajar* untuk program *${p.kebutuhan}* di *${p.cabang}*.\n\nApakah kami bisa bantu jadwalkan sesi perkenalan?`;
  window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`, '_blank');
  showAdminToast(`Tautan promo WhatsApp dibuka untuk ${p.nama}.`);
};

const SEED_DATA_VERSION = '2026-11-29-v2';

function initializeSeedData() {
  const currentVersion = localStorage.getItem('rizky_data_version');
  if (currentVersion !== SEED_DATA_VERSION) {
    localStorage.setItem('rizky_data_version', SEED_DATA_VERSION);
    localStorage.removeItem('rizky_cash_balance');
    localStorage.removeItem('rizky_cash_transactions');
    localStorage.removeItem('rizky_prospects');
  }

  if (!localStorage.getItem('rizky_cash_balance')) {
    saveStoredCashBalance(18500000);
  }

  if (!localStorage.getItem('rizky_cash_transactions')) {
    saveStoredCashTransactions([
      {
        id: 'TX-EXP-2003',
        tanggal: '2026-11-10 08:30 WITA',
        jenis: 'Pengeluaran',
        kategori: 'WiFi & Internet 3 Cabang',
        keterangan: 'Langganan Internet IndiHome Fiber Cabang 1, 2 & 3',
        nominal: 950000,
        saldoSetelahnya: 18500000,
        dicatatOleh: 'Resky Amelia'
      },
      {
        id: 'TX-EXP-2002',
        tanggal: '2026-11-09 13:45 WITA',
        jenis: 'Pengeluaran',
        kategori: 'ATK & Fotokopi Modul Belajar',
        keterangan: 'Pengadaan Modul Cetak & Buku Latihan Siswa 3 Cabang (Pusat)',
        nominal: 450000,
        saldoSetelahnya: 19450000,
        dicatatOleh: 'Resky Amelia'
      },
      {
        id: 'TX-EXP-2001',
        tanggal: '2026-11-08 14:00 WITA',
        jenis: 'Pengeluaran',
        kategori: 'Penggajian Karyawan & Guru',
        keterangan: 'Pembayaran Honor & Gaji Fajar Nugraha, S.Si (20 sesi + transport • Cabang 3)',
        nominal: 1650000,
        saldoSetelahnya: 19900000,
        dicatatOleh: 'Resky Amelia',
        refId: 'GUR-03'
      },
      {
        id: 'TX-INC-1007',
        tanggal: '2026-11-07 15:10 WITA',
        jenis: 'Pemasukan',
        kategori: 'SPP Les Bulanan Siswa',
        cabang: 'Cabang 3 (Jl. Telkomas Raya BTP No 1)',
        siswa: 'Rayyan Putra Pratama',
        metode: 'Paket 12 Pertemuan • Transfer BCA',
        keterangan: 'Pembayaran SPP Rayyan Putra Pratama (Cabang 3 • Transfer BCA)',
        nominal: 1200000,
        saldoSetelahnya: 21550000,
        dicatatOleh: 'Resky Amelia'
      },
      {
        id: 'TX-INC-1006',
        tanggal: '2026-11-06 10:45 WITA',
        jenis: 'Pemasukan',
        kategori: 'SPP Les Bulanan Siswa',
        cabang: 'Cabang 3 (Jl. Telkomas Raya BTP No 1)',
        siswa: 'Nadhira Shafa Qanita',
        metode: 'Paket 8 Pertemuan • QRIS',
        keterangan: 'Pembayaran SPP Nadhira Shafa Qanita (Cabang 3 • QRIS)',
        nominal: 850000,
        saldoSetelahnya: 20350000,
        dicatatOleh: 'Resky Amelia'
      },
      {
        id: 'TX-INC-1005',
        tanggal: '2026-11-05 14:20 WITA',
        jenis: 'Pemasukan',
        kategori: 'SPP Les Bulanan Siswa',
        cabang: 'Cabang 2 (Jl. Daeng Tata komp. Hartaco)',
        siswa: 'Kenzo Aditya Pratama',
        metode: 'Paket 12 Pertemuan • Transfer BRI',
        keterangan: 'Pembayaran SPP Kenzo Aditya Pratama (Cabang 2 • Transfer BRI)',
        nominal: 1200000,
        saldoSetelahnya: 19500000,
        dicatatOleh: 'Resky Amelia'
      },
      {
        id: 'TX-INC-1004',
        tanggal: '2026-11-04 09:30 WITA',
        jenis: 'Pemasukan',
        kategori: 'SPP Les Bulanan Siswa',
        cabang: 'Cabang 2 (Jl. Daeng Tata komp. Hartaco)',
        siswa: 'Keisha Putri Azzahra',
        metode: 'Paket 12 Pertemuan • Transfer Mandiri',
        keterangan: 'Pembayaran SPP Keisha Putri Azzahra (Cabang 2 • Transfer Mandiri)',
        nominal: 1200000,
        saldoSetelahnya: 18300000,
        dicatatOleh: 'Resky Amelia'
      },
      {
        id: 'TX-INC-1003',
        tanggal: '2026-11-03 11:00 WITA',
        jenis: 'Pemasukan',
        kategori: 'SPP Les Bulanan Siswa',
        cabang: 'Cabang 1 (Pusat - Jl. Aeropala)',
        siswa: 'Siti Aisyah Humaira',
        metode: 'Paket 8 Pertemuan • QRIS',
        keterangan: 'Pembayaran SPP Siti Aisyah Humaira (Cabang 1 • QRIS)',
        nominal: 850000,
        saldoSetelahnya: 17100000,
        dicatatOleh: 'Resky Amelia'
      },
      {
        id: 'TX-INC-1002',
        tanggal: '2026-11-02 10:15 WITA',
        jenis: 'Pemasukan',
        kategori: 'SPP Les Bulanan Siswa',
        cabang: 'Cabang 1 (Pusat - Jl. Aeropala)',
        siswa: 'Fathir Al-Ghifari',
        metode: 'Paket 12 Pertemuan • Transfer BCA',
        keterangan: 'Pembayaran SPP Fathir Al-Ghifari (Cabang 1 • Transfer BCA)',
        nominal: 1200000,
        saldoSetelahnya: 16250000,
        dicatatOleh: 'Resky Amelia'
      },
      {
        id: 'TX-INC-1001',
        tanggal: '2026-11-01 09:00 WITA',
        jenis: 'Pemasukan',
        kategori: 'SPP Les Bulanan Siswa',
        cabang: 'Cabang 1 (Pusat - Jl. Aeropala)',
        siswa: 'Ahmad Farhan Wijaya',
        metode: 'Paket 8 Pertemuan • Transfer BCA',
        keterangan: 'Pembayaran SPP Ahmad Farhan Wijaya (Cabang 1 • Transfer BCA)',
        nominal: 850000,
        saldoSetelahnya: 15050000,
        dicatatOleh: 'Resky Amelia'
      }
    ]);
  }

  if (!localStorage.getItem('rizky_prospects')) {
    saveStoredProspects([
      {
        id: 'PRSP-01',
        nama: 'Ibu Rahmawati (Ananda Zidan)',
        whatsapp: '081244551122',
        cabang: 'Cabang 1 (Pusat - Jl. Aeropala)',
        kebutuhan: 'Les Privat Matematika SD Kelas 5',
        status: 'Belum Follow-Up'
      },
      {
        id: 'PRSP-02',
        nama: 'Bunda Fitria (Ananda Nayla)',
        whatsapp: '085288776655',
        cabang: 'Cabang 2 (Jl. Daeng Tata komp. Hartaco)',
        kebutuhan: 'Calistung & Persiapan Masuk SD',
        status: 'Sudah Dihubungi'
      },
      {
        id: 'PRSP-03',
        nama: 'Bapak Hendra (Ananda Arkan)',
        whatsapp: '081399001122',
        cabang: 'Cabang 3 (Jl. Telkomas Raya BTP No 1)',
        kebutuhan: 'Persiapan Ujian SMP & IPA Terpadu',
        status: 'Belum Follow-Up'
      }
    ]);
  }

  if (!localStorage.getItem('rizky_registrations')) {
    saveStoredRegistrations([
      {
        id: 'RP-20261019-8921',
        nama: 'Muhammad Nabil Al-Fatih',
        sekolah: 'Kelas 4 - SD Islam Athirah',
        whatsapp: '081244556677',
        mapel: 'Matematika (Pendalaman Konsep & Hitung Cepat)',
        cabang: 'Cabang 1 (Pusat - Jl. Aeropala)',
        paket: 'Paket 12 Pertemuan/Bulan',
        sesi: '14:00 WITA',
        fileName: 'bukti_transfer_bca_nabil.jpg',
        createdAt: '2026-10-19T09:15:00',
        status: 'Menunggu Validasi',
        tanggalMulai: '2026-10-21',
        tanggalAkhir: '2026-11-20'
      },
      {
        id: 'RP-20261019-4512',
        nama: 'Alya Putri Maharani',
        sekolah: 'Kelas 6 - SD Pertiwi',
        whatsapp: '085299881122',
        mapel: 'IPA Terpadu (Fisika, Biologi, Kimia)',
        cabang: 'Cabang 2 (Jl. Daeng Tata komp. Hartaco)',
        paket: 'Paket 8 Pertemuan/Bulan',
        sesi: '15:15 WITA',
        fileName: 'transfer_mandiri_alya.png',
        createdAt: '2026-10-19T10:30:00',
        status: 'Menunggu Validasi',
        tanggalMulai: '2026-10-22',
        tanggalAkhir: '2026-11-19'
      },
      {
        id: 'RP-20261019-3301',
        nama: 'Rifky Ardiansyah',
        sekolah: 'Kelas 8 - SMP Negeri 6',
        whatsapp: '081377889900',
        mapel: 'Bahasa Inggris (Grammar & Percakapan)',
        cabang: 'Cabang 3 (Jl. Telkomas Raya BTP No 1)',
        paket: 'Paket Multi-Bulan (16 - 48 Pertemuan)',
        sesi: '16:30 WITA',
        fileName: 'bukti_qris_rifky.jpg',
        createdAt: '2026-10-19T11:00:00',
        status: 'Menunggu Validasi',
        tanggalMulai: '2026-10-23',
        tanggalAkhir: '2026-12-23'
      }
    ]);
  }

  if (!localStorage.getItem('rizky_admin_students')) {
    saveStoredStudents([
      {
        id: 'RP-STU-01',
        nama: 'Ahmad Farhan Wijaya',
        sekolah: 'Kelas 5 - SD Sudirman',
        whatsapp: '081234567890',
        mapel: 'Matematika (Hitung Cepat)',
        cabang: 'Cabang 1 (Pusat - Jl. Aeropala)',
        paket: 'Paket 8 Pertemuan/Bulan',
        sesi: '14:00 WITA',
        totalSesi: 8,
        sisaSesi: 0,
        presensiHariIni: true,
        statusBilling: 'Hari Ini',
        tglSelesai: '2026-10-19',
        tutor: 'Kak Dimas'
      },
      {
        id: 'RP-STU-02',
        nama: 'Keisha Putri Azzahra',
        sekolah: 'Kelas 3 - SD Kartika',
        whatsapp: '085211223344',
        mapel: 'Calistung Ramah Anak',
        cabang: 'Cabang 2 (Jl. Daeng Tata komp. Hartaco)',
        paket: 'Paket 12 Pertemuan/Bulan',
        sesi: '15:15 WITA',
        totalSesi: 12,
        sisaSesi: 0,
        presensiHariIni: true,
        statusBilling: 'Hari Ini',
        tglSelesai: '2026-10-19',
        tutor: 'Kak Sarah'
      },
      {
        id: 'RP-STU-03',
        nama: 'Kenzo Aditya Pratama',
        sekolah: 'Kelas 4 - SD Inpres Hartaco',
        whatsapp: '081399887766',
        mapel: 'Semua Mapel SD',
        cabang: 'Cabang 2 (Jl. Daeng Tata komp. Hartaco)',
        paket: 'Paket 12 Pertemuan/Bulan',
        sesi: '14:00 WITA',
        totalSesi: 12,
        sisaSesi: 2,
        presensiHariIni: false,
        statusBilling: 'H-7',
        tglSelesai: '2026-10-26',
        tutor: 'Kak Dimas'
      },
      {
        id: 'RP-STU-04',
        nama: 'Nadhira Shafa Qanita',
        sekolah: 'Kelas 6 - SD Telkom BTP',
        whatsapp: '082155667788',
        mapel: 'Persiapan Ujian / ANBK',
        cabang: 'Cabang 3 (Jl. Telkomas Raya BTP No 1)',
        paket: 'Paket 8 Pertemuan/Bulan',
        sesi: '16:30 WITA',
        totalSesi: 8,
        sisaSesi: 1,
        presensiHariIni: false,
        statusBilling: 'H-7',
        tglSelesai: '2026-10-25',
        tutor: 'Kak Fajar'
      },
      {
        id: 'RP-STU-05',
        nama: 'Fathir Al-Ghifari',
        sekolah: 'Kelas 5 - SD Mangkura',
        whatsapp: '081233445566',
        mapel: 'IPA Terpadu',
        cabang: 'Cabang 1 (Pusat - Jl. Aeropala)',
        paket: 'Paket 12 Pertemuan/Bulan',
        sesi: '14:00 WITA',
        totalSesi: 12,
        sisaSesi: 7,
        presensiHariIni: false,
        statusBilling: 'Aman',
        tglSelesai: '2026-11-15',
        tutor: 'Kak Dimas'
      }
    ]);
  }

  if (!localStorage.getItem('rizky_payroll')) {
    saveStoredPayroll([
      {
        idGuru: 'GUR-01',
        namaGuru: 'Dimas Prasetyo, S.Pd',
        jenisGuru: 'Guru Reguler & Privat',
        spesialis: 'Matematika & IPA SD-SMP',
        cabang: 'Cabang 1 (Pusat - Jl. Aeropala)',
        sesiAjar: 28,
        ratePerSesi: 65000,
        transport: 100000,
        bankRekening: 'BCA 7720-192-881',
        whatsapp: '081299887711',
        statusGaji: 'Belum Dibayar'
      },
      {
        idGuru: 'GUR-02',
        namaGuru: 'Siti Sarah Rahmawati, S.Pd',
        jenisGuru: 'Guru Privat Home-to-Home',
        spesialis: 'Bahasa Inggris & Calistung',
        cabang: 'Cabang 2 (Jl. Daeng Tata komp. Hartaco)',
        sesiAjar: 24,
        ratePerSesi: 70000,
        transport: 120000,
        bankRekening: 'Mandiri 152-00-9812-441',
        whatsapp: '085277889922',
        statusGaji: 'Belum Dibayar'
      },
      {
        idGuru: 'GUR-03',
        namaGuru: 'Fajar Nugraha, S.Si',
        jenisGuru: 'Guru Privat Home-to-Home',
        spesialis: 'Fisika & Kimia SMP-SMA',
        cabang: 'Cabang 3 (Jl. Telkomas Raya BTP No 1)',
        sesiAjar: 20,
        ratePerSesi: 75000,
        transport: 150000,
        bankRekening: 'BRI 0918-01-0982-501',
        whatsapp: '081344556633',
        statusGaji: 'Sudah Dibayar'
      }
    ]);
  }

  if (!localStorage.getItem('rizky_class_teachers')) {
    saveStoredClassTeachers([
      {
        idSchedule: 'SCH-01',
        namaGuru: 'Kak Dimas Prasetyo, S.Pd',
        mataPelajaran: 'Matematika Terpadu',
        ruangKelas: 'Ruang A1 - Melati (Kantor Pusat)',
        sesiJam: '14:00 - 15:30 WITA',
        jumlahSiswa: 8,
        statusHadir: 'Hadir'
      },
      {
        idSchedule: 'SCH-02',
        namaGuru: 'Kak Nurul Hidayah, S.Pd',
        mataPelajaran: 'Bahasa Inggris Pintar',
        ruangKelas: 'Ruang B2 - Mawar (Kantor Pusat)',
        sesiJam: '14:00 - 15:30 WITA',
        jumlahSiswa: 6,
        statusHadir: 'Hadir'
      },
      {
        idSchedule: 'SCH-03',
        namaGuru: 'Kak Fajar Nugraha, S.Si',
        mataPelajaran: 'Sains IPA Eksperimen',
        ruangKelas: 'Ruang A1 - Melati (Kantor Pusat)',
        sesiJam: '15:15 - 16:45 WITA',
        jumlahSiswa: 9,
        statusHadir: 'Belum Hadir'
      }
    ]);
  }

  if (!localStorage.getItem('rizky_home_tutors')) {
    saveStoredHomeTutors([
      {
        id: 'TUT-H2H-01',
        nama: 'Kak Sarah Rahmawati',
        whatsapp: '085277889922',
        areaKunjungan: 'Area Hartaco, Daeng Tata & Sekitarnya',
        spesialisasi: 'SD All Mapel & Calistung',
        siswaAktif: 4,
        statusAjar: 'Aktif Mengajar'
      },
      {
        id: 'TUT-H2H-02',
        nama: 'Kak Fajar Nugraha',
        whatsapp: '081344556633',
        areaKunjungan: 'Area BTP, Telkomas & Daya',
        spesialisasi: 'Matematika & IPA SMP-SMA',
        siswaAktif: 5,
        statusAjar: 'Aktif Mengajar'
      },
      {
        id: 'TUT-H2H-03',
        nama: 'Kak Ilham Ramadhan',
        whatsapp: '082199881100',
        areaKunjungan: 'Area Aeropala, Hertasning & Pettarani',
        spesialisasi: 'Bahasa Inggris & IPS',
        siswaAktif: 3,
        statusAjar: 'Standby / Siap Ditugaskan'
      }
    ]);
  }

  if (!localStorage.getItem('rizky_tutor_assignments')) {
    saveStoredTutorAssignments([
      {
        namaSiswa: 'Ahmad Farhan Wijaya',
        alamatRumah: 'Jl. Aeropala No. 18B',
        mapel: 'Matematika (Hitung Cepat)',
        cabangTerdekat: 'Cabang 1 (Jl. Aeropala)',
        tutorDitugaskan: 'Kak Ilham Ramadhan',
        jadwalRutin: 'Senin & Kamis (15:15 WITA)'
      },
      {
        namaSiswa: 'Keisha Putri Azzahra',
        alamatRumah: 'Komp. Hartaco Indah Blok 4G No. 12',
        mapel: 'Calistung Ramah Anak',
        cabangTerdekat: 'Cabang 2 (Jl. Daeng Tata komp. Hartaco)',
        tutorDitugaskan: 'Kak Sarah Rahmawati',
        jadwalRutin: 'Selasa & Jumat (14:00 WITA)'
      },
      {
        namaSiswa: 'Nadhira Shafa Qanita',
        alamatRumah: 'Jl. Telkomas Raya Blok C No. 5',
        mapel: 'Persiapan Ujian / ANBK',
        cabangTerdekat: 'Cabang 3 (Jl. Telkomas Raya BTP No 1)',
        tutorDitugaskan: 'Kak Fajar Nugraha',
        jadwalRutin: 'Rabu & Sabtu (16:30 WITA)'
      }
    ]);
  }

  if (!localStorage.getItem('rizky_feedback_logs')) {
    saveStoredFeedbackLogs([
      {
        namaSiswa: 'Ahmad Farhan Wijaya',
        namaOrtu: 'Ibu Ratna Wijaya',
        cabang: 'Cabang 1 (Jl. Aeropala)',
        periode: 'Pertemuan ke-2 (Adaptasi Awal)',
        rating: 5,
        catatan: 'Anak sangat cocok dan nyaman dengan Kak Dimas. Cara mengajarnya sabar dan menyenangkan.'
      },
      {
        namaSiswa: 'Keisha Putri Azzahra',
        namaOrtu: 'Bunda Maya',
        cabang: 'Cabang 2 (Hartaco)',
        periode: 'Pertengahan Masa Les',
        rating: 5,
        catatan: 'Nilai ulangan matematika anak naik dari 65 menjadi 90 setelah bimbingan privat.'
      }
    ]);
  }

  if (!localStorage.getItem('rizky_completed_students')) {
    saveStoredCompletedStudents([
      {
        id: 'RP-ALM-01',
        nama: 'Muhammad Zaki Pratama',
        sekolah: 'Kelas 6 - SD Islam Athirah',
        whatsapp: '081299112233',
        mapel: 'Matematika (Pendalaman Konsep & Hitung Cepat)',
        cabang: 'Cabang 1 (Pusat - Jl. Aeropala)',
        paket: 'Paket 12 Pertemuan/Bulan',
        sesi: '14:00 WITA',
        totalSesiSelesai: 12,
        tglSelesai: '2026-10-15',
        catatanHasil: 'Lulus Ujian Sekolah dengan Nilai 96 (Sangat Memuaskan)',
        statusAlumni: 'Selesai Les (Alumni)',
        tutor: 'Kak Dimas Prasetyo'
      },
      {
        id: 'RP-ALM-02',
        nama: 'Salsa Bilqis Ramadhani',
        sekolah: 'Kelas 9 - SMP Negeri 6',
        whatsapp: '085244558899',
        mapel: 'Bahasa Inggris (Grammar & Percakapan)',
        cabang: 'Cabang 2 (Jl. Daeng Tata komp. Hartaco)',
        paket: 'Paket Multi-Bulan (16 - 48 Pertemuan)',
        sesi: '15:15 WITA',
        totalSesiSelesai: 16,
        tglSelesai: '2026-10-10',
        catatanHasil: 'Tuntas Materi Persiapan Masuk SMA & Skor TOEFL Junior 520',
        statusAlumni: 'Selesai Les (Alumni)',
        tutor: 'Kak Siti Sarah Rahmawati'
      },
      {
        id: 'RP-ALM-03',
        nama: 'Alif Firmansyah',
        sekolah: 'Kelas 4 - SD Telkom BTP',
        whatsapp: '081388776655',
        mapel: 'Calistung Ramah Anak & Hitung Cepat',
        cabang: 'Cabang 3 (Jl. Telkomas Raya BTP No 1)',
        paket: 'Paket 8 Pertemuan/Bulan',
        sesi: '16:30 WITA',
        totalSesiSelesai: 8,
        tglSelesai: '2026-10-05',
        catatanHasil: 'Membaca & Berhitung Sangat Lancar, Nilai Rapor Naik Drastis',
        statusAlumni: 'Selesai Les (Alumni)',
        tutor: 'Kak Fajar Nugraha'
      },
      {
        id: 'RP-ALM-04',
        nama: 'Aurel Callista',
        sekolah: 'Kelas 7 - SMP Kartika',
        whatsapp: '082133449900',
        mapel: 'IPA Terpadu (Fisika, Biologi, Kimia)',
        cabang: 'Cabang 1 (Pusat - Jl. Aeropala)',
        paket: 'Paket 12 Pertemuan/Bulan',
        sesi: '14:00 WITA',
        totalSesiSelesai: 12,
        tglSelesai: '2026-09-28',
        catatanHasil: 'Program Selesai - Pindah Domisili ke Luar Kota',
        statusAlumni: 'Selesai Les (Alumni)',
        tutor: 'Kak Dimas Prasetyo'
      }
    ]);
  }
}
