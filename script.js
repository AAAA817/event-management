// Seed DB
const DB = {
  vendors: JSON.parse(localStorage.getItem('t_vendors') || '[{"id":"v1","pass":"123","items":[{"id":1001,"name":"Stage LED","price":1500}],"requests":[],"membership":"basic"}]'),
  users: JSON.parse(localStorage.getItem('t_users') || '[{"id":"u1","pass":"123","orders":[],"guests":[]}]')
};

// Persist DB to localStorage
function persist() {
  localStorage.setItem('t_vendors', JSON.stringify(DB.vendors));
  localStorage.setItem('t_users', JSON.stringify(DB.users));
}

// Shortcuts
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
function show(el) { el && el.classList.remove('hidden'); }
function hide(el) { el && el.classList.add('hidden'); }
function hideAll() {
  ['homeView','adminLoginView','adminDash','vendorLoginView','vendorRegisterView','vendorDash','userLoginView','userRegisterView','userDash']
  .forEach(id => { const e = document.getElementById(id); if(e) e.classList.add('hidden'); });
}

document.addEventListener('DOMContentLoaded', () => {

  // Initial view
  hideAll();
  show($('#homeView'));

  // Eye toggle for passwords
  document.body.addEventListener('click', e => {
    const eye = e.target.closest('button.eye');
    if(!eye) return;
    const target = document.getElementById(eye.dataset.target);
    if(!target) return;
    target.type = target.type === 'password' ? 'text' : 'password';
    eye.textContent = target.type === 'password' ? '👁️' : '🙈';
  });

  // Role buttons on home
  $$('.role-btn').forEach(btn => btn.addEventListener('click', () => {
    const role = btn.dataset.role;
    if(role === 'admin') { hideAll(); show($('#adminLoginView')); }
    else if(role === 'vendor') { hideAll(); show($('#vendorLoginView')); }
    else if(role === 'user') { hideAll(); show($('#userLoginView')); }
  }));

  // Start button (default admin login)
  $('#startBtn').addEventListener('click', () => { hideAll(); show($('#adminLoginView')); });

  /** ----------------- ADMIN FLOW ----------------- **/

  // Back to home
  $('#adminBackBtn').addEventListener('click', () => { hideAll(); show($('#homeView')); });

  // Login
  $('#adminLoginBtn').addEventListener('click', () => {
    const id = $('#adminLoginId').value.trim();
    const pwd = $('#adminLoginPwd').value;
    if(id === 'admin' && pwd === 'admin123') {
      hideAll();
      show($('#adminDash'));
      loadAdminPane('maintenance');
    } else {
      alert('Invalid admin credentials');
    }
  });

  // Logout
  $('#adminLogout').addEventListener('click', () => { persist(); hideAll(); show($('#homeView')); });

  // Admin menu clicks
  $('#adminSide').addEventListener('click', e => {
    const m = e.target.closest('[data-admin-pane]');
    if(m) loadAdminPane(m.dataset.adminPane);
  });

  // Load admin pane
  function loadAdminPane(pane) {
    const out = $('#adminContent');
    out.innerHTML = '';
    // mark active
    $$('#adminSide .menu-item').forEach(mi => mi.classList.remove('active'));
    $$('#adminSide [data-admin-pane]').forEach(mi => { if(mi.dataset.adminPane === pane) mi.classList.add('active'); });

    if(pane === 'maintenance') {
      out.innerHTML = `<h4>Maintenance Menu</h4><div class='muted'>Add/Update Memberships • Add/Update User/Vendor • Users Management • Vendor Management</div>`;
    } 
    else if(pane === 'members') {
      out.innerHTML = `<h4>Add/Update Membership</h4>
        <label>Vendor ID</label><input id='m_vid'>
        <label>Membership</label><select id='m_lvl'><option>basic</option><option>premium</option></select>
        <div style='margin-top:10px'><button class='btn' id='saveM'>Save</button></div>`;
      $('#saveM').addEventListener('click', () => {
        const vId = $('#m_vid').value.trim();
        const lvl = $('#m_lvl').value;
        const v = DB.vendors.find(x => x.id === vId);
        if(!v) return alert('Vendor not found');
        v.membership = lvl;
        persist();
        alert('Membership updated');
      });
    } 
    else if(pane === 'users') {
      out.innerHTML = `<h4>Users</h4><div class='list'>${DB.users.map(u => `
        <div class='list-item'>
          <div><strong>${u.id}</strong><div class='muted'>Orders:${u.orders.length}</div></div>
          <div><button data-del-u='${u.id}' class='btn secondary'>Delete</button></div>
        </div>`).join('')}</div>`;
      out.querySelectorAll('[data-del-u]').forEach(b => b.addEventListener('click', () => {
        const id = b.dataset.delU;
        DB.users = DB.users.filter(x => x.id !== id);
        persist();
        loadAdminPane('users');
      }));
    } 
    else if(pane === 'vendors') {
      out.innerHTML = `<h4>Vendors</h4><div class='list'>${DB.vendors.map(v => `
        <div class='list-item'>
          <div><strong>${v.id}</strong><div class='muted'>Items:${v.items.length} • Membership:${v.membership||'none'}</div></div>
          <div><button data-del-v='${v.id}' class='btn secondary'>Delete</button></div>
        </div>`).join('')}</div>`;
      out.querySelectorAll('[data-del-v]').forEach(b => b.addEventListener('click', () => {
        const id = b.dataset.delV;
        DB.vendors = DB.vendors.filter(x => x.id !== id);
        persist();
        loadAdminPane('vendors');
      }));
    }
  }

  /** ----------------- VENDOR FLOW ----------------- **/

  $('#vendorBackBtn').addEventListener('click', () => { hideAll(); show($('#homeView')); });
  $('#vendorToRegisterBtn').addEventListener('click', () => { hideAll(); show($('#vendorRegisterView')); });
  $('#vendorRegBackBtn').addEventListener('click', () => { hideAll(); show($('#vendorLoginView')); });

  // Register Vendor
  $('#vendorRegBtn').addEventListener('click', () => {
    const id = $('#vendorRegId').value.trim(), pwd = $('#vendorRegPwd').value;
    if(!id || !pwd) return alert('Provide id and password');
    if(DB.vendors.find(v => v.id === id)) return alert('Vendor exists');
    DB.vendors.push({id, pass: pwd, items: [], requests: [], membership: 'basic'});
    persist();
    alert('Vendor registered');
    hideAll(); show($('#vendorLoginView'));
  });

  // Vendor Login
  $('#vendorLoginBtn').addEventListener('click', () => {
    const id = $('#vendorLoginId').value.trim(), pwd = $('#vendorLoginPwd').value;
    const v = DB.vendors.find(x => x.id === id && x.pass === pwd);
    if(!v) return alert('Incorrect vendor credentials');
    hideAll(); show($('#vendorDash')); loadVendorPane('main', v);
  });

  $('#vendorLogout').addEventListener('click', () => { persist(); hideAll(); show($('#homeView')); });

  // Vendor side delegation
  $('#vendorSide').addEventListener('click', e => {
    const m = e.target.closest('[data-v-pane]');
    if(m) loadVendorPane(m.dataset.vPane);
  });

  function loadVendorPane(pane, vendorObj) {
    const vid = vendorObj ? vendorObj.id : $('#vendorLoginId').value.trim();
    const v = DB.vendors.find(x => x.id === vid);
    const out = $('#vendorContent');
    out.innerHTML = '';
    $$('#vendorSide .menu-item').forEach(mi => mi.classList.remove('active'));
    $$('#vendorSide [data-v-pane]').forEach(mi => { if(mi.dataset.vPane === pane) mi.classList.add('active'); });
    if(!v) return out.innerHTML = '<div class="muted">Vendor not found</div>';

    if(pane === 'main') {
      out.innerHTML = `<h4>Main Page</h4><div class='muted'>Vendor: ${v.id} • Membership: ${v.membership||'none'}</div>
        <div style='margin-top:12px'><button class='btn' id='gotoMyItems'>Go to My Items</button></div>`;
      $('#gotoMyItems')?.addEventListener('click', () => loadVendorPane('myitems', v));
    }
    if(pane === 'myitems') {
      out.innerHTML = `<h4>My Items</h4><div class='list'>${v.items.map(it => `
        <div class='list-item'>
          <div><strong>${it.name}</strong><div class='muted'>₹${it.price} • ${it.status||'available'}</div></div>
          <div>
            <button data-toggle='${it.id}' data-v='${v.id}' class='btn secondary'>${it.status||'available'}</button>
            <button data-del='${it.id}' data-v='${v.id}' class='btn'>Delete</button>
          </div>
        </div>`).join('')}</div>`;
      out.querySelectorAll('[data-toggle]').forEach(b => {
        b.addEventListener('click', () => {
          const iid = b.dataset.toggle, vid = b.dataset.v;
          const vendor = DB.vendors.find(x => x.id === vid);
          if(!vendor) return;
          const it = vendor.items.find(x => x.id == iid);
          if(it) { it.status = it.status === 'available' ? 'unavailable' : 'available'; persist(); loadVendorPane('myitems', {id:vendor.id}); }
        });
      });
      out.querySelectorAll('[data-del]').forEach(b => {
        b.addEventListener('click', () => {
          const iid = b.dataset.del, vid = b.dataset.v;
          const vendor = DB.vendors.find(x => x.id === vid);
          if(!vendor) return;
          vendor.items = vendor.items.filter(x => x.id != iid);
          persist();
          loadVendorPane('myitems', {id:vendor.id});
        });
      });
    }
    if(pane === 'additem') {
      out.innerHTML = `<h4>Add Item</h4>
        <label>Item Name</label><input id='newItemName'>
        <label>Price</label><input id='newItemPrice'>
        <div style='margin-top:10px'><button class='btn' id='saveNewItem'>Add</button></div>`;
      $('#saveNewItem')?.addEventListener('click', () => {
        const name = $('#newItemName').value.trim();
        const price = parseFloat($('#newItemPrice').value) || 0;
        if(!name) return alert('Enter name');
        v.items.push({id: Date.now(), name, price, status: 'available'});
        persist();
        alert('Item added');
        loadVendorPane('myitems', v);
      });
    }
    if(pane === 'transactions') {
      out.innerHTML = `<h4>Transactions</h4><div class='muted'>Transactions for vendor: ${v.id}</div>
        <div class='list'>${DB.users.flatMap(u => u.orders)
          .filter(o => o.vendor === v.id)
          .map(o => `<div class='list-item'><div><strong>${o.item}</strong><div class='muted'>₹${o.price} • ${o.status}</div></div></div>`).join('') || '<div class="muted">No transactions</div>'}</div>`;
    }
  }

  /** ----------------- USER FLOW ----------------- **/

  $('#userToRegisterBtn').addEventListener('click', () => { hideAll(); show($('#userRegisterView')); });
  $('#userRegBackBtn').addEventListener('click', () => { hideAll(); show($('#userLoginView')); });
  $('#userRegBtn').addEventListener('click', () => {
    const id = $('#userRegId').value.trim(), pwd = $('#userRegPwd').value;
    if(!id || !pwd) return alert('Provide id and password');
    if(DB.users.find(u => u.id === id)) return alert('User exists');
    DB.users.push({id, pass: pwd, orders: [], guests: []});
    persist();
    alert('User registered');
    hideAll(); show($('#userLoginView'));
  });

  $('#userBackBtn').addEventListener('click', () => { hideAll(); show($('#homeView')); });
  $('#userLoginBtn').addEventListener('click', () => {
    const id = $('#userLoginId').value.trim(), pwd = $('#userLoginPwd').value;
    const u = DB.users.find(x => x.id === id && x.pass === pwd);
    if(!u) return alert('Incorrect user credentials');
    hideAll(); show($('#userDash')); loadUserPane('vendors', u);
  });

  $('#userLogout').addEventListener('click', () => { persist(); hideAll(); show($('#homeView')); });

  // User menu delegation
  $('#userSide').addEventListener('click', e => {
    const m = e.target.closest('[data-u-pane]');
    if(m) loadUserPane(m.dataset.uPane);
  });

  function loadUserPane(pane, userObj) {
    const uid = userObj ? userObj.id : $('#userLoginId').value.trim();
    const u = DB.users.find(x => x.id === uid);
    if(!u) return alert('User not found');

    $$('#userSide .menu-item').forEach(mi => mi.classList.remove('active'));
    $$('#userSide [data-u-pane]').forEach(mi => { if(mi.dataset.uPane === pane) mi.classList.add('active'); });

    const out = $('#userContent');
    out.innerHTML = '';
    if(pane === 'vendors') {
      out.innerHTML = `<h4>Catalog</h4><div class='list'>${DB.vendors.flatMap(v => v.items.map(it => `
        <div class='list-item'>
          <div><strong>${it.name}</strong><div class='muted'>Vendor:${v.id} • ₹${it.price}</div></div>
          <div><button class='btn' data-add='${it.id}' data-v='${v.id}'>Add</button></div>
        </div>`)).join('')}</div>`;
      out.querySelectorAll('[data-add]').forEach(b => b.addEventListener('click', () => {
        addToCart(b.dataset.add, b.dataset.v, u);
      }));
    }
    if(pane === 'cart') {
      out.innerHTML = `<h4>Cart/Orders</h4>${u.orders.length ? u.orders.map(o => `
        <div class='list-item'><div><strong>${o.item}</strong><div class='muted'>Vendor:${o.vendor} • ₹${o.price} • ${o.status}</div></div></div>`).join('') : '<div class="muted">No orders</div>'}`;
    }
    if(pane === 'guest') {
      out.innerHTML = `<h4>Guest List</h4><div class='muted'>Guests: ${u.guests.length}</div>`;
    }
    if(pane === 'orders') {
      out.innerHTML = `<h4>Order Status</h4><div class='list'>${u.orders.map(o => `
        <div class='list-item'><div><strong>${o.item}</strong><div class='muted'>${o.status} • Vendor:${o.vendor}</div></div></div>`).join('')}</div>`;
    }
  }

  function addToCart(iid, vid, u) {
    const item = DB.vendors.flatMap(v => v.items).find(i => i.id == iid);
    if(!item) return alert('Item not found');
    u.orders.push({id: Date.now(), vendor: vid, item: item.name, price: item.price, status: 'Placed'});
    persist();
    alert('Added to cart');
    loadUserPane('cart', u);
  }

}); // DOMContentLoaded end

// Persist before closing
window.addEventListener('beforeunload', persist);
