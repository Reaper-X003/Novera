const fs = require('fs');

const productDB = {
    'm1': { title: "Aero Core - Crimson", cat: "men", type: "footwear", price: 45.00, originalPrice: 75.00, saleBadge: "Sale 40% Off", desc: "The absolute essential for every rotation. Bold crimson colorway, synthetic leather, and EVA foam.", mainImage: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=1000", sizes: '7,8,9,10,11,12' },
    'm2': { title: "Stealth Runner Black", cat: "men", type: "footwear", price: 35.00, originalPrice: null, saleBadge: "", desc: "Stay under the radar. Lightweight mesh upper and stealthy dark aesthetics for ultimate workouts.", mainImage: "https://images.unsplash.com/photo-1605348532760-6753d2c43329?auto=format&fit=crop&q=80&w=1000", sizes: '8,9,9.5,10,11' },
    'm3': { title: "Neo Sprint V2", cat: "men", type: "footwear", price: 42.50, originalPrice: null, saleBadge: "", desc: "Responsive cushioning and a vibrant heel clip. Turn heads while you crush your daily lap times.", mainImage: "https://images.unsplash.com/photo-1518002171953-a080ee817e1f?auto=format&fit=crop&q=80&w=1000", sizes: '8,9,10,11,12' },
    'm4': { title: "Urban Leather Low", cat: "men", type: "footwear", price: 55.00, originalPrice: null, saleBadge: "Premium", desc: "Premium synthetic leather finish. Perfect for casual Fridays or an upscale, polished street look.", mainImage: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&q=80&w=1000", sizes: '7,8,9,10' },
    'w1': { title: "WMNS Comfort Runner - Pink", cat: "women", type: "footwear", price: 39.99, originalPrice: null, saleBadge: "New", desc: "Designed exclusively for women's feet. Supreme arch support with a subtle pastel pink colorway.", mainImage: "https://images.unsplash.com/photo-1550614000-4b95d4661851?auto=format&fit=crop&q=80&w=1000", sizes: '5,6,7,8,9,10' },
    'w2': { title: "WMNS Platform Low", cat: "women", type: "footwear", price: 45.00, originalPrice: null, saleBadge: "", desc: "Give yourself a lift. A clean classic upper sitting on an exaggerated vulcanized platform sole.", mainImage: "https://images.unsplash.com/photo-1515347619362-e6fdceb804ec?auto=format&fit=crop&q=80&w=1000", sizes: '6,7,8,9' },
    'w3': { title: "WMNS Retro High", cat: "women", type: "footwear", price: 49.99, originalPrice: 65.00, saleBadge: "Sale", desc: "Vintage basketball vibes retooled for today's streetwear. Distinctive off-white leather overlays.", mainImage: "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&q=80&w=1000", sizes: '5,6,7,8' },
    'w4': { title: "WMNS Volt Swift", cat: "women", type: "footwear", price: 35.00, originalPrice: null, saleBadge: "", desc: "Speed through your day. Hyper-light mesh upper for breathability exactly where you need it.", mainImage: "https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&q=80&w=1000", sizes: '6,7,8,9,10' },
    'a1': { title: "Heavyweight Box Tee", cat: "men", type: "apparel", price: 19.99, originalPrice: null, saleBadge: "Popular", desc: "100% Cotton, 250gsm. A perfectly draped oversized fit that holds its shape all day long.", mainImage: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&q=80&w=1000", sizes: 'S,M,L,XL,XXL' },
    'a2': { title: "Cropped Training Hoodie", cat: "women", type: "apparel", price: 24.99, originalPrice: 35.00, saleBadge: "Sale", desc: "Ultra-soft fleece blend in a modern cropped cut. Perfect for layering over your gym gear.", mainImage: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&q=80&w=1000", sizes: 'XS,S,M,L' },
    'a3': { title: "Tech Cargo Joggers", cat: "men", type: "apparel", price: 34.00, originalPrice: null, saleBadge: "", desc: "Water-resistant woven fabric. Multiple utility pockets to keep your everyday carry secure.", mainImage: "https://images.unsplash.com/photo-1628045763025-a226785f79a9?auto=format&fit=crop&q=80&w=1000", sizes: 'S,M,L,XL' },
    'a4': { title: "Seamless Workout Tight", cat: "women", type: "apparel", price: 29.99, originalPrice: null, saleBadge: "", desc: "Squat-proof, high-waisted seamless design. Complete flexibility without any riding up.", mainImage: "https://images.unsplash.com/photo-1506629082955-511b1aa562c8?auto=format&fit=crop&q=80&w=1000", sizes: 'XS,S,M,L' }
};

function generateHTML(id, product) {
    const badgeHTML = product.saleBadge ? `<div class="badge ${product.originalPrice ? 'sale' : 'new'}">${product.saleBadge}</div>` : '';
    const originalPriceAttr = product.originalPrice ? `data-orig-price="${product.originalPrice}"` : '';
    const originalPriceHTML = product.originalPrice ? `<span class="price old-price">$${product.originalPrice.toFixed(2)}</span>` : '';
    const priceClass = product.originalPrice ? 'sale-price' : '';

    return `
                    <div class="product-card" data-id="${id}" data-category="${product.cat}" data-type="${product.type}" data-title="${product.title}" data-price="${product.price}" ${originalPriceAttr} data-desc="${product.desc.replace(/"/g, '&quot;')}" data-img="${product.mainImage}" data-sizes="${product.sizes}" data-badge="${product.saleBadge || ''}" onclick="openProduct(this)">
                        ${badgeHTML}
                        <div class="img-wrapper">
                            <img src="${product.mainImage}" alt="${product.title}" loading="lazy">
                            <button class="quick-add" onclick="event.stopPropagation(); quickAddToCart(this)"><i class="fas fa-plus"></i> Quick Add</button>
                        </div>
                        <div class="product-meta">
                            <div class="stars" style="color:#f1c40f;"><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star-half-alt"></i></div>
                            <h3>${product.title}</h3>
                            <div class="price-row">
                                <span class="price ${priceClass}">$${product.price.toFixed(2)}</span>
                                ${originalPriceHTML}
                            </div>
                        </div>
                    </div>`;
}

// 1. Rewrite index.html
let html = fs.readFileSync('index.html', 'utf8');

const bestsellersKeys = ['m1', 'w1', 'a2', 'm4'];
const bestsellersHTML = bestsellersKeys.map(k => generateHTML(k, productDB[k])).join('');
html = html.replace(/<div class="product-grid-4" id="home-bestsellers-grid">[\s\S]*?<\/div>\s*<\/div>/, `<div class="product-grid-4" id="home-bestsellers-grid">${bestsellersHTML}
                </div>
            </div>`);

const allKeys = Object.keys(productDB);
const allHtml = allKeys.map(k => generateHTML(k, productDB[k])).join('');
html = html.replace(/<div class="product-grid-3" id="shop-product-grid">[\s\S]*?<\/div>\s*<!-- Pagination/, `<div class="product-grid-3" id="shop-product-grid">${allHtml}
                    </div>
                    <!-- Pagination`);
                    
fs.writeFileSync('index.html', html);
console.log('Modified index.html');
