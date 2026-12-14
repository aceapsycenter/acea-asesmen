/* =====================================================================
   KONFIGURASI PORTAL ASESMEN ACEA
   Isi SUPABASE_URL dan SUPABASE_KEY dari Supabase:
   Project Settings → API Keys (atau tombol "Connect").
   - SUPABASE_KEY = publishable key (sb_publishable_...) atau anon key.
   - JANGAN PERNAH mengisi secret / service_role key di sini.
   Selama dua nilai ini kosong, portal berjalan dalam MODE DEMO
   (data hanya tersimpan di browser ini, untuk mencoba-coba).
   ===================================================================== */
window.ACEA_CONFIG = {
  SUPABASE_URL: 'https://hdpborhnxtwldkybydgc.supabase.co',
  SUPABASE_KEY: 'sb_publishable_wms9VrGZNDGgY7_TFyDW8w_UWd-TbY7',

  PORTAL_URL:  'https://asesmen.aceapsycenter.com',
  WEBSITE_URL: 'https://aceapsycenter.com',
  ORG_NAME:    'ACEA Psychology Center',
  ORG_EMAIL:   'aceapsycenter@gmail.com',
  WA_ADMIN:    '6285875094831',
  TOKEN_DAYS:  7          // masa berlaku token default (hari)
};
