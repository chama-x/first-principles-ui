# Concrete UI Patterns: AI Slop vs. Human Craft

Use these code patterns to avoid common AI failure modes. Read this file before writing JSX or Tailwind markup.

---

## 1. Headers: Cluttered vs. Minimal

### ❌ BAD (AI Slop: 7 items crammed together, unrequested controls)
```html
<header class="flex items-center justify-between p-4 bg-neutral-900 border-b border-neutral-800">
  <div class="flex items-center gap-2">
    <div class="p-2 bg-amber-500 rounded-lg">Logo</div>
    <span class="font-bold">Brand Store</span>
    <span class="text-xs bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded-full">Featured</span>
  </div>
  <div class="flex items-center gap-2">
    <span class="bg-neutral-800 px-3 py-1 rounded-full text-xs">Branch: Central</span>
    <span class="bg-neutral-800 px-3 py-1 rounded-full text-xs">Status: Active • 15m</span>
  </div>
  <input class="bg-neutral-800 rounded-full px-4 py-1 text-xs" placeholder="Search..." />
  <button class="bg-neutral-800 px-3 py-1 rounded-full text-xs">Track Status</button>
  <button class="bg-amber-500 px-4 py-1.5 rounded-full text-xs">Cart ($0.00)</button>
</header>
```

### ✅ GOOD (Human Craft: 3 clean zones, breathing room, max height h-16)
```html
<header class="h-16 px-8 flex items-center justify-between border-b border-neutral-100 dark:border-neutral-800/60 bg-white dark:bg-neutral-950">
  <div class="text-base font-semibold tracking-tight text-neutral-900 dark:text-white">
    Brand
  </div>
  <div class="w-full max-w-sm mx-8">
    <input 
      type="text" 
      placeholder="Search items..." 
      class="w-full px-4 py-2 text-sm rounded-xl bg-neutral-100 dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400"
    />
  </div>
  <div class="flex items-center gap-4">
    <button class="text-sm font-medium text-neutral-900 dark:text-white hover:text-neutral-600 dark:hover:text-neutral-300 transition-colors">
      Cart (2)
    </button>
  </div>
</header>
```

---

## 2. Product Cards: Badge-Stuffed vs. Typographic Restraint

### ❌ BAD (AI Slop: 4 badges, 2 buttons, marketing fluff)
```html
<div class="p-4 rounded-2xl bg-neutral-900 border border-neutral-800">
  <div class="relative">
    <img src="..." class="rounded-xl w-full h-48 object-cover" />
    <span class="absolute top-2 left-2 bg-amber-500 text-white text-[10px] px-2 py-0.5 rounded-full">Top Choice</span>
    <span class="absolute top-2 left-24 bg-neutral-800 text-white text-[10px] px-2 py-0.5 rounded-full">Popular</span>
    <span class="absolute top-2 right-2 bg-neutral-800/80 text-amber-400 text-[10px] px-2 py-0.5 rounded-full">★ 4.9</span>
    <span class="absolute bottom-2 right-2 bg-amber-500 text-white text-[10px] px-2 py-0.5 rounded-full">Quick View</span>
  </div>
  <h3 class="text-lg font-bold text-white mt-3">Signature Item & <span class="text-amber-400">Special Add-on</span></h3>
  <p class="text-xs text-neutral-400 mt-1">Supercharge your daily workflow with seamless artisanal craft...</p>
  <div class="flex items-center justify-between mt-4">
    <span class="text-lg font-bold text-white">$28.00</span>
    <div class="flex gap-2">
      <button class="bg-amber-500 text-white text-xs px-3 py-1.5 rounded-lg">Configure</button>
      <button class="bg-neutral-800 text-white text-xs px-3 py-1.5 rounded-lg">+ Add Item</button>
    </div>
  </div>
</div>
```

### ✅ GOOD (Human Craft: Photo hero, tactile surface, clean typography, 1 button)
```html
<div class="group flex flex-col justify-between p-4 rounded-2xl bg-white dark:bg-neutral-900 ring-1 ring-black/[0.06] dark:ring-white/[0.08] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] transition-all duration-200 hover:shadow-md">
  <div>
    <div class="aspect-4/3 overflow-hidden rounded-xl bg-neutral-100 dark:bg-neutral-800 mb-3">
      <img src="..." alt="Item preview" class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-102" />
    </div>
    <div class="flex items-baseline justify-between gap-2">
      <h3 class="text-base font-medium text-neutral-900 dark:text-neutral-100">
        Item Name
      </h3>
      <span class="text-sm font-medium text-neutral-900 dark:text-neutral-100 tabular-nums">
        $24.00
      </span>
    </div>
    <p class="text-xs text-neutral-500 dark:text-neutral-400 mt-1 line-clamp-2">
      Concise one-sentence description of the item.
    </p>
  </div>
  <div class="mt-4 pt-3 border-t border-neutral-100 dark:border-neutral-800/60 flex items-center justify-between">
    <span class="text-xs text-neutral-400 tabular-nums">15–20 mins</span>
    <button class="text-xs font-medium px-3.5 py-1.5 rounded-lg bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 hover:opacity-90 active:scale-[0.98] transition-all">
      Add to Cart
    </button>
  </div>
</div>
```

---

## 3. Section Grouping: Nested Boxes vs. Whitespace

### ❌ BAD (AI Slop: Box inside box inside box)
```html
<div class="border border-neutral-300 p-6 rounded-xl">
  <h2>Settings Group</h2>
  <div class="border border-neutral-200 p-4 rounded-lg mt-4">
    <h3>Sub-panel</h3>
    <div class="border border-neutral-100 p-3 rounded mt-2">
      <p>Option item</p>
    </div>
  </div>
</div>
```

### ✅ GOOD (Human Craft: Grouping by generous whitespace, zero nested borders)
```html
<section class="max-w-2xl py-12">
  <h2 class="text-xl font-semibold tracking-tight text-neutral-900 dark:text-white mb-8">
    Settings Group
  </h2>
  
  <div class="space-y-8">
    <div class="flex items-center justify-between py-4 border-b border-neutral-100 dark:border-neutral-800">
      <div>
        <div class="text-sm font-medium text-neutral-900 dark:text-neutral-100">Notification Channels</div>
        <div class="text-xs text-neutral-500 mt-0.5">Route critical alerts to registered webhook endpoints</div>
      </div>
      <input type="checkbox" class="h-4 w-4 rounded border-neutral-300 text-neutral-900 focus:ring-neutral-500" />
    </div>
  </div>
</section>
```

---

## 4. Dashboards & Analytics: Flat Card Grid vs. Asymmetric Focal Stage

### ❌ BAD (AI Slop: Flat row of 4 identical equal-weight boxes, eye has nowhere to land)
```html
<div class="grid grid-cols-4 gap-4 mb-6">
  <div class="p-6 bg-white border border-neutral-200 rounded-xl"><h3>Metric 1</h3><p class="text-2xl font-bold">$1.2M</p></div>
  <div class="p-6 bg-white border border-neutral-200 rounded-xl"><h3>Metric 2</h3><p class="text-2xl font-bold">5 Orders</p></div>
  <div class="p-6 bg-white border border-neutral-200 rounded-xl"><h3>Metric 3</h3><p class="text-2xl font-bold">$8.6M</p></div>
  <div class="p-6 bg-white border border-neutral-200 rounded-xl"><h3>Metric 4</h3><p class="text-2xl font-bold">88.9%</p></div>
</div>
```

### ✅ GOOD (Human Craft: 1 dominant visual stage + quiet compact secondary stats)
```html
<!-- Example for data-dense dashboards; for product showcases or landing views, compose fluidly to ground the subject within the viewport -->
<div class="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
  <!-- Dominant visual workspace -->
  <div class="lg:col-span-8 p-6 rounded-2xl bg-white dark:bg-neutral-900 ring-1 ring-black/[0.06] dark:ring-white/[0.08] shadow-sm">
    <div class="flex items-center justify-between mb-6">
      <div>
        <h2 class="text-base font-semibold text-neutral-900 dark:text-white">Active Operations Horizon</h2>
        <p class="text-xs text-neutral-500 mt-0.5">Live throughput across primary regional facilities</p>
      </div>
      <span class="text-xs font-medium text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-md tabular-nums">
        94.2% Optimal
      </span>
    </div>
    <!-- Interactive operational stage -->
    <div class="h-64 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-100 dark:border-neutral-800 flex items-center justify-center">
      <!-- High-fidelity visual canvas or chart -->
    </div>
  </div>

  <!-- Quiet Flank: subordinate monochrome metrics -->
  <div class="lg:col-span-4 flex flex-col justify-between gap-4">
    <div class="p-5 rounded-xl bg-white dark:bg-neutral-900 ring-1 ring-black/[0.06] dark:ring-white/[0.08]">
      <span class="text-xs text-neutral-500">Operating Cash</span>
      <div class="text-2xl font-semibold text-neutral-900 dark:text-white mt-1 tabular-nums">$8.65M</div>
      <span class="text-xs text-neutral-400 mt-1 block tabular-nums">14.2 mo runway</span>
    </div>
    <div class="p-5 rounded-xl bg-white dark:bg-neutral-900 ring-1 ring-black/[0.06] dark:ring-white/[0.08]">
      <span class="text-xs text-neutral-500">Active Facilities</span>
      <div class="text-2xl font-semibold text-neutral-900 dark:text-white mt-1 tabular-nums">4 Regional Hubs</div>
      <span class="text-xs text-neutral-400 mt-1 block">Zero unresolved outages</span>
    </div>
  </div>
</div>
```

---

## 5. Component Tactile Physics (Native Fallback)

When external motion libraries (`motion.dev`) are not installed, encode this tactile physics floor directly in Tailwind + React:

### Surface & Border Specular Light
- **Avoid:** Harsh `border border-neutral-300` boxes.
- **Use:** Alpha rings with specular inner highlight:
  ```html
  <div class="rounded-2xl bg-white dark:bg-neutral-900 ring-1 ring-black/[0.06] dark:ring-white/[0.08] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.12)]">
  ```

### Snappy Spring Motion & Active State
- **Avoid:** `transition-all duration-500` or default linear timing.
- **Use:** Snappy custom bezier curves and tactile click depression:
  ```html
  <button class="transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.01] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-offset-2">
  ```

---

## 6. CSS Substrate Inoculations

1. **Grid Track Clamp:** Always wrap image-bearing arbitrary grid tracks in `minmax(0, 1fr)`:
   ```html
   <!-- ✅ CORRECT -->
   <div class="grid grid-cols-[minmax(0,1fr)_320px] gap-8">
   ```
2. **Page Root Scroll:** Use `overflow-x: clip` instead of `overflow-x: hidden` on root/body:
   ```html
   <body class="min-h-screen overflow-x-clip bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100">
   ```
3. **Tabular Numerals:** Apply `tabular-nums` to every price, percentage, date, and metric:
   ```html
   <span class="font-medium tabular-nums">$1,248.50</span>
   ```
4. **Browser Selection Theme:** Theme text selection to match the signature brand accent in `globals.css` or root:
   ```html
   <div class="selection:bg-neutral-900 selection:text-white dark:selection:bg-white dark:selection:text-neutral-900">
   ```
