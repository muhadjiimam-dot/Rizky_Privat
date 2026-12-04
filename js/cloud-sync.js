/**
 * RIZKY PRIVAT - Cloud Sync & Secure Auth Layer (Supabase)
 * Isi SUPABASE_URL dan SUPABASE_ANON_KEY dari Dashboard Supabase -> Project Settings -> API
 */
(function () {
  const SUPABASE_URL = 'https://ejexcdgzsnhnuddkxcae.supabase.co';
  const SUPABASE_ANON_KEY = 'sb_publishable_gqCEzp5hw4eUjcfFEAASIQ_0hAcWfMz';

  let client = null;

  function getClient() {
    if (client) return client;
    if (
      SUPABASE_URL &&
      SUPABASE_ANON_KEY &&
      window.supabase &&
      typeof window.supabase.createClient === 'function'
    ) {
      client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    }
    return client;
  }

  function isConfigured() {
    return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY && getClient());
  }

  async function submitRegistration(record) {
    const sb = getClient();
    if (!sb) return { ok: true, mode: 'local' };

    const { error } = await sb.from('rizky_registrations').insert({
      id: record.id,
      nama: record.nama,
      sekolah: record.sekolah || '',
      whatsapp: record.whatsapp,
      mapel: record.mapel || '',
      cabang: record.cabang || '',
      paket: record.paket || '',
      sesi: record.sesi || '',
      file_name: record.fileName || 'bukti_transfer.jpg',
      bukti_data_url: record.buktiDataUrl || '',
      tanggal_mulai: record.tanggalMulai || '',
      tanggal_akhir: record.tanggalAkhir || '',
      status: record.status || 'Menunggu Validasi'
    });

    if (error) {
      console.error('Supabase insert registration error:', error);
      return { ok: false, error };
    }
    return { ok: true, mode: 'cloud' };
  }

  async function submitProspect(record) {
    const sb = getClient();
    if (!sb) return { ok: true, mode: 'local' };

    const { error } = await sb.from('rizky_prospects').insert({
      id: record.id,
      nama: record.nama,
      whatsapp: record.whatsapp,
      cabang: record.cabang || '',
      kebutuhan: record.kebutuhan || '',
      status: record.status || 'Belum Follow-Up'
    });

    if (error) {
      console.error('Supabase insert prospect error:', error);
      return { ok: false, error };
    }
    return { ok: true, mode: 'cloud' };
  }

  async function signInAdmin(email, password) {
    const sb = getClient();
    if (!sb) return { ok: false, mode: 'local' };

    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (error) return { ok: false, error };
    return { ok: true, user: data.user, mode: 'cloud' };
  }

  async function signOutAdmin() {
    const sb = getClient();
    if (!sb) return;
    await sb.auth.signOut();
  }

  async function pullAllAdminData() {
    const sb = getClient();
    if (!sb) return false;

    try {
      const [regsRes, prospRes, stateRes] = await Promise.all([
        sb.from('rizky_registrations').select('*').order('created_at', { ascending: false }),
        sb.from('rizky_prospects').select('*').order('created_at', { ascending: false }),
        sb.from('rizky_app_state').select('*')
      ]);

      if (!regsRes.error && Array.isArray(regsRes.data)) {
        const mappedRegs = regsRes.data.map(r => ({
          id: r.id,
          nama: r.nama,
          sekolah: r.sekolah,
          whatsapp: r.whatsapp,
          mapel: r.mapel,
          cabang: r.cabang,
          paket: r.paket,
          sesi: r.sesi,
          fileName: r.file_name,
          buktiDataUrl: r.bukti_data_url || '',
          createdAt: r.created_at,
          status: r.status,
          tanggalMulai: r.tanggal_mulai || '',
          tanggalAkhir: r.tanggal_akhir || ''
        }));
        localStorage.setItem('rizky_registrations', JSON.stringify(mappedRegs));
      }

      if (!prospRes.error && Array.isArray(prospRes.data)) {
        localStorage.setItem('rizky_prospects', JSON.stringify(prospRes.data));
      }

      if (!stateRes.error && Array.isArray(stateRes.data)) {
        stateRes.data.forEach(row => {
          if (row.key === 'rizky_cash_balance') {
            localStorage.setItem(row.key, String(row.value));
          } else {
            localStorage.setItem(row.key, JSON.stringify(row.value));
          }
        });
      }
      return true;
    } catch (err) {
      console.error('Supabase pullAllAdminData error:', err);
      return false;
    }
  }

  async function pushStateKey(key, value) {
    const sb = getClient();
    if (!sb) return;

    try {
      if (key === 'rizky_registrations' && Array.isArray(value)) {
        const rows = value.map(r => ({
          id: r.id,
          nama: r.nama,
          sekolah: r.sekolah || '',
          whatsapp: r.whatsapp,
          mapel: r.mapel || '',
          cabang: r.cabang || '',
          paket: r.paket || '',
          sesi: r.sesi || '',
          file_name: r.fileName || 'bukti_transfer.jpg',
          bukti_data_url: r.buktiDataUrl || '',
          tanggal_mulai: r.tanggalMulai || '',
          tanggal_akhir: r.tanggalAkhir || '',
          status: r.status || 'Menunggu Validasi'
        }));
        if (rows.length > 0) await sb.from('rizky_registrations').upsert(rows);
        return;
      }

      if (key === 'rizky_prospects' && Array.isArray(value)) {
        if (value.length > 0) await sb.from('rizky_prospects').upsert(value);
        return;
      }

      await sb.from('rizky_app_state').upsert({
        key,
        value,
        updated_at: new Date().toISOString()
      });
    } catch (err) {
      console.error('Supabase pushStateKey error:', err);
    }
  }

  function subscribeRealtime(onEvent) {
    const sb = getClient();
    if (!sb) return;

    sb.channel('rizky-admin-realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'rizky_registrations' }, async () => {
        await pullAllAdminData();
        if (typeof onEvent === 'function') onEvent('registration');
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'rizky_prospects' }, async () => {
        await pullAllAdminData();
        if (typeof onEvent === 'function') onEvent('prospect');
      })
      .subscribe();
  }

  window.RizkyCloud = {
    isConfigured,
    submitRegistration,
    submitProspect,
    signInAdmin,
    signOutAdmin,
    pullAllAdminData,
    pushStateKey,
    subscribeRealtime
  };
})();
