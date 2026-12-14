document.addEventListener('DOMContentLoaded', () => {
    // 1. Mobile Hamburger Menu Toggle
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    hamburger.addEventListener('click', () => {
        navMenu.classList.toggle('active');
    });

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
        });
    });

    // 2. Shopping Cart & DAILY DUO Promotion Logic (ซื้อ 2 ชิ้น ลด 10%)
    let cart = [];

    const cartBtn = document.getElementById('cart-btn');
    const cartModal = document.getElementById('cart-modal');
    const closeModal = document.getElementById('close-modal');
    const cartCountEl = document.getElementById('cart-count');
    const cartItemsContainer = document.getElementById('cart-items-container');
    const subtotalPriceEl = document.getElementById('subtotal-price');
    const discountRowEl = document.getElementById('discount-row');
    const discountAmountEl = document.getElementById('discount-amount');
    const discountNoticeEl = document.getElementById('discount-notice');
    const totalPriceEl = document.getElementById('total-price');
    const toastEl = document.getElementById('toast');

    function showToast(message) {
        toastEl.textContent = message;
        toastEl.classList.add('show');
        setTimeout(() => {
            toastEl.classList.remove('show');
        }, 2500);
    }

    function addToCart(name, price, qty = 1) {
        const existingItem = cart.find(item => item.name === name);
        if (existingItem) {
            existingItem.qty += qty;
        } else {
            cart.push({ name, price: Number(price), qty });
        }
        updateCartUI();
        showToast(`เพิ่ม "${name}" ลงในตะกร้าแล้ว`);
    }

    function changeQty(name, delta) {
        const itemIndex = cart.findIndex(item => item.name === name);
        if (itemIndex > -1) {
            cart[itemIndex].qty += delta;
            if (cart[itemIndex].qty <= 0) {
                cart.splice(itemIndex, 1);
            }
            updateCartUI();
        }
    }

    function updateCartUI() {
        const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
        cartCountEl.textContent = totalQty;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p class="empty-cart-msg">ยังไม่มีสินค้าในตะกร้า</p>';
            subtotalPriceEl.textContent = '0 บาท';
            totalPriceEl.textContent = '0 บาท';
            discountRowEl.style.display = 'none';
            discountNoticeEl.style.display = 'none';
            return;
        }

        cartItemsContainer.innerHTML = cart.map(item => `
            <div class="cart-item">
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <span>${item.price.toLocaleString()} บาท / ชิ้น</span>
                </div>
                <div class="cart-item-controls">
                    <button class="qty-btn" data-name="${item.name}" data-delta="-1">-</button>
                    <span>${item.qty}</span>
                    <button class="qty-btn" data-name="${item.name}" data-delta="1">+</button>
                </div>
            </div>
        `).join('');

        // Attach +/- events
        document.querySelectorAll('.qty-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                changeQty(btn.dataset.name, Number(btn.dataset.delta));
            });
        });

        // Calculate Price & 10% Bundle Discount (ซื้อ 2 ชิ้นขึ้นไป ลด 10%)
        const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
        let discount = 0;

        if (totalQty >= 2) {
            discount = Math.round(subtotal * 0.10);
            discountRowEl.style.display = 'flex';
            discountNoticeEl.style.display = 'block';
        } else {
            discountRowEl.style.display = 'none';
            discountNoticeEl.style.display = 'none';
        }

        const total = subtotal - discount;

        subtotalPriceEl.textContent = `${subtotal.toLocaleString()} บาท`;
        discountAmountEl.textContent = `-${discount.toLocaleString()} บาท`;
        totalPriceEl.textContent = `${total.toLocaleString()} บาท`;
    }

    // Add single product buttons
    document.querySelectorAll('.add-to-cart').forEach(button => {
        button.addEventListener('click', () => {
            addToCart(button.dataset.name, button.dataset.price, 1);
        });
    });

    // Shop Bundle button (เพิ่ม Everyday Basic Tee + Relax Fit Shirt อย่างละ 1 ตัว)
    const shopBundleBtn = document.getElementById('shop-bundle-btn');
    shopBundleBtn.addEventListener('click', () => {
        addToCart('Everyday Basic Tee', 390, 1);
        addToCart('Relax Fit Shirt', 450, 1);
        showToast('เพิ่มเซ็ตคู่ DAILY DUO (รับส่วนลด 10%) ลงตะกร้าแล้ว!');
    });

    // Modal Controls
    cartBtn.addEventListener('click', () => cartModal.classList.add('active'));
    closeModal.addEventListener('click', () => cartModal.classList.remove('active'));
    cartModal.addEventListener('click', (e) => {
        if (e.target === cartModal) cartModal.classList.remove('active');
    });

    // Checkout Action
    document.getElementById('checkout-btn').addEventListener('click', () => {
        if (cart.length === 0) {
            showToast('กรุณาเลือกสินค้าลงตะกร้าก่อนสั่งซื้อ');
            return;
        }
        alert(`ขอบคุณที่สั่งซื้อสินค้ากับ NORTH LANE!\nยอดชำระสุทธิ: ${totalPriceEl.textContent}`);
        cart = [];
        updateCartUI();
        cartModal.classList.remove('active');
    });
});