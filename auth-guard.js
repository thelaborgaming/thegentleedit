/* Sends signed-out visitors to login.html. Load in <head> AFTER supabase-config.js and the supabase-js script.
   Inert until supabase-config.js is filled in. Do NOT add this to sign.html (client signing stays public). */
(function () {
  var c = window.GE_AUTH || {};
  if (!c.supabaseUrl || !c.supabaseAnonKey || /YOUR-/.test(c.supabaseUrl + c.supabaseAnonKey)) return;

  var page = location.pathname.split('/').pop() || 'index.html';
  function toLogin() {
    location.replace('login.html?next=' + encodeURIComponent(page + location.search));
  }

  // Hide the page until the session is confirmed, so nothing flashes for signed-out visitors
  var hide = document.createElement('style');
  hide.id = 'ge-auth-hide';
  hide.textContent = 'html{visibility:hidden}';
  document.head.appendChild(hide);
  function reveal() { var s = document.getElementById('ge-auth-hide'); if (s) s.remove(); }

  if (!window.supabase) return toLogin();   // library failed to load: fail closed
  var sb = window.supabase.createClient(c.supabaseUrl, c.supabaseAnonKey, { auth: { persistSession: true, autoRefreshToken: true } });
  window.geSupabase = sb;
  window.geSignOut = function () { try { sessionStorage.removeItem('ge_quotes_v1'); } catch (e) {} return sb.auth.signOut().then(function () { location.replace('login.html'); }); };

  sb.auth.getSession().then(function (r) { if (r.data && r.data.session) reveal(); else toLogin(); }, toLogin);
  sb.auth.onAuthStateChange(function (ev) { if (ev === 'SIGNED_OUT') toLogin(); });
})();
