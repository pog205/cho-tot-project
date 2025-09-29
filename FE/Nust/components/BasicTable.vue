<template>
  <section class="container py-4">
    <!-- Bộ lọc -->
    <header class="mb-4">
      <div class="card shadow filter-card">
        <div
          class="card-header bg-white border-0 py-3 d-flex justify-content-between align-items-center"
        >
          <h5 class="mb-0 text-primary fw-bold">
            <i class="bi bi-funnel-fill me-2"></i> Bộ lọc tìm kiếm
          </h5>
          <button
            class="btn btn-sm btn-outline-primary rounded-pill"
            type="button"
            @click="showFilter = !showFilter"
            :aria-expanded="showFilter"
          >
            <i
              :class="showFilter ? 'bi bi-chevron-up' : 'bi bi-chevron-down'"
            ></i>
            {{ showFilter ? "Thu gọn" : "Mở rộng" }}
          </button>
        </div>
        <div
          class="card-body filter-collapse"
          :class="{ 'filter-collapsed': !showFilter }"
          ref="filterBody"
        >
          <!-- form -->
          <form @submit.prevent="onFilter">
            <div class="row g-3 align-items-end">
              <div class="col-lg-5 col-md-6">
                <label class="form-label fw-semibold">
                  <i class="bi bi-search me-1"></i> Tìm kiếm
                </label>
                <input
                  type="text"
                  v-model="search"
                  class="form-control rounded-pill"
                  placeholder="Nhập tên hoặc mô tả..."
                />
              </div>
              <div class="col-lg-2 col-md-6">
                <label class="form-label fw-semibold">Địa chỉ</label>
                <select v-model="diaChi" class="form-select rounded-pill">
                  <option value="">Tất cả</option>
                  <option v-for="city in cities" :key="city">{{ city }}</option>
                </select>
              </div>
              <div class="col-lg-2 col-md-6">
                <label class="form-label fw-semibold">Sắp xếp</label>
                <select v-model="sort" class="form-select rounded-pill">
                  <option value="">Mặc định</option>
                  <option value="gia_asc">Giá ↑</option>
                  <option value="gia_desc">Giá ↓</option>
                </select>
              </div>
              <!-- khoảng giá -->
              <div class="col-lg-3 col-md-12">
                <label class="form-label fw-semibold"
                  ><i class="bi bi-cash-coin me-1"></i>Khoảng giá</label
                >
                <div class="d-flex gap-2 mb-2">
                  <input
                    type="number"
                    v-model.number="minPrice"
                    class="form-control rounded-pill"
                    placeholder="Từ"
                  />
                  <input
                    type="number"
                    v-model.number="maxPrice"
                    class="form-control rounded-pill"
                    placeholder="Đến"
                  />
                </div>
                <div class="price-slider-wrap">
                  <div class="range-track" :style="trackStyle"></div>
                  <input
                    type="range"
                    min="0"
                    max="50000000"
                    v-model.number="minRange"
                    @input="onRangeMin"
                  />
                  <input
                    type="range"
                    min="0"
                    max="50000000"
                    v-model.number="maxRange"
                    @input="onRangeMax"
                  />
                  <div
                    class="d-flex justify-content-between mt-1 small fw-bold text-danger"
                  >
                    <span>{{ formatGia(minPrice) }}</span>
                    <span>{{ formatGia(maxPrice) }}</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="row pt-3 justify-content-end">
              <div class="col-auto">
                <button
                  class="btn btn-outline-danger rounded-pill"
                  type="button"
                  @click="clearFilters"
                >
                  <i class="bi bi-x-circle me-1"></i> Xóa bộ lọc
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </header>

    <!-- danh sách sản phẩm -->
    <div class="row g-4">
      <div
        v-for="product in products"
        :key="product._id"
        class="col-12 col-sm-6 col-md-4 col-lg-3"
      >
        <div class="card h-100 product-card shadow-sm border-0">
          <div class="img-hover-wrap">
            <img
              :src="product.link_anh[0]"
              class="card-img-top rounded-top"
              :alt="product.ten_san_pham"
            />
          </div>
          <div class="card-body d-flex flex-column">
            <h6 class="fw-bold mb-1">{{ product.ten_san_pham }}</h6>
            <div class="text-danger fw-bold">{{ formatGia(product.gia) }}</div>
            <div class="text-muted small mb-2">
              <i class="bi bi-geo-alt me-1"></i>{{ product.dia_chi }}
            </div>
            <div class="small flex-grow-1 text-truncate">
              {{ truncate(product.mo_ta, 80) }}
            </div>
            <button
              class="btn btn-warning rounded-pill mt-2"
              @click="showDetail(product)"
            >
              Xem chi tiết
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- pagination -->
    <nav class="d-flex justify-content-center align-items-center gap-2 my-4">
      <button
        class="btn btn-outline-primary rounded-pill px-3"
        :disabled="pageNumber === 1"
        @click="changePage(pageNumber - 1)"
      >
        <i class="bi bi-chevron-left"></i>
      </button>
      <span class="fw-semibold">Trang {{ pageNumber }} / {{ totalPages }}</span>
      <button
        class="btn btn-outline-primary rounded-pill px-3"
        :disabled="isLast"
        @click="changePage(pageNumber + 1)"
      >
        <i class="bi bi-chevron-right"></i>
      </button>
    </nav>
  </section>
</template>
<script setup>
import { ref, onMounted, watch, computed, onBeforeUnmount } from "vue";
import { fetchProducts } from "../service/chotot";

const products = ref([]);
const pageNumber = ref(1);
const pageSize = ref(8);
const totalPages = ref(1);
const isLast = ref(false);
const search = ref("");
const diaChi = ref("");
const sort = ref("");
const selectedProduct = ref(null);
const minPrice = ref(0);
const maxPrice = ref(50000000);
const priceRange = ref([0, 50000000]);
const minRange = ref(0);
const maxRange = ref(50000000);
const showFilter = ref(true);

const cities = [
  "Hà Nội",
  "Tp Hồ Chí Minh",
  "Đà Nẵng",
  "Hải Phòng",
  "Cần Thơ",
  "Bình Dương",
  "Đồng Nai",
  "Bà Rịa - Vũng Tàu",
  "Quảng Ninh",
  "Thanh Hóa",
  "Nghệ An",
  "Huế",
  "Long An",
  "Bắc Ninh",
  "Hải Dương",
  "Vĩnh Phúc",
  "Phú Thọ",
  "Thái Nguyên",
  "Lâm Đồng",
  "Nam Định",
];

function truncate(str, n) {
  if (!str) return "";
  return str.length > n ? str.slice(0, n) + "..." : str;
}

async function loadProducts(page = 1) {
  const params = {
    page,
    limit: pageSize.value,
    search: search.value,
    dia_chi: diaChi.value,
    sort: sort.value,
  };
  if (
    minPrice.value !== undefined &&
    minPrice.value !== null &&
    minPrice.value !== ""
  ) {
    params.minPrice = minPrice.value;
  }
  if (
    maxPrice.value !== undefined &&
    maxPrice.value !== null &&
    maxPrice.value !== ""
  ) {
    params.maxPrice = maxPrice.value;
  }
  const res = await fetchProducts(params);
  console.log(res);
  products.value = res.content;
  pageNumber.value = res.pageNumber;
  totalPages.value = res.totalPages;
  isLast.value = res.isLast;
}

function onFilter() {
  loadProducts(1);
}

function changePage(page) {
  loadProducts(page);
}

function showDetail(product) {
  selectedProduct.value = product;
}
function formatGia(gia) {
  if (gia === undefined || gia === null) return "Liên hệ";
  return gia.toLocaleString("vi-VN") + " đ";
}
function onRangeMin(e) {
  const val = Number(e.target.value);
  if (val > maxRange.value) {
    minRange.value = maxRange.value;
  } else {
    minRange.value = val;
  }
}
function onRangeMax(e) {
  const val = Number(e.target.value);
  if (val < minRange.value) {
    maxRange.value = minRange.value;
  } else {
    maxRange.value = val;
  }
}
function onSliderChange(val) {
  // not used (leftover)
}
function onInputMin() {
  if (minPrice.value < 0) minPrice.value = 0;
  if (minPrice.value > maxPrice.value) minPrice.value = maxPrice.value;
  priceRange.value = [minPrice.value, maxPrice.value];
  minRange.value = minPrice.value;
}
function onInputMax() {
  if (maxPrice.value > 50000000) maxPrice.value = 50000000;
  if (maxPrice.value < minPrice.value) maxPrice.value = minPrice.value;
  priceRange.value = [minPrice.value, maxPrice.value];
  maxRange.value = maxPrice.value;
}
onMounted(() => {
  loadProducts();
});
// sync when the underlying range inputs change
watch([minRange, maxRange], ([min, max]) => {
  // clamp
  if (min > max) {
    min = max;
    minRange.value = min;
  }
  if (max < min) {
    max = min;
    maxRange.value = max;
  }
  minPrice.value = min;
  maxPrice.value = max;
  priceRange.value = [min, max];
});
// debounce API calls when filters change
const filterTimeout = ref(null);
watch(
  [search, diaChi, sort, minPrice, maxPrice],
  () => {
    if (filterTimeout.value) clearTimeout(filterTimeout.value);
    filterTimeout.value = setTimeout(() => {
      pageNumber.value = 1;
      loadProducts(1);
      filterTimeout.value = null;
    }, 3000);
  },
  { deep: false }
);

onBeforeUnmount(() => {
  if (filterTimeout.value) {
    clearTimeout(filterTimeout.value);
    filterTimeout.value = null;
  }
});
function formatSlider(val) {
  if (val === 0) return "0";
  if (val === 50000000) return "50tr";
  return (val / 1000000).toFixed(1) + "tr";
}

const trackStyle = computed(() => {
  const min = Number(minRange.value || 0);
  const max = Number(maxRange.value || 0);
  const total = 50000000;
  const left = Math.round((min / total) * 100);
  const right = Math.round((max / total) * 100);
  return {
    left: left + "%",
    width: Math.max(right - left, 0) + "%",
    background: "linear-gradient(90deg, #ffcdd2, #e53935)",
    borderRadius: "6px",
    height: "6px",
    position: "absolute",
    top: "50%",
    transform: "translateY(-50%)",
  };
});
function clearFilters() {
  search.value = "";
  diaChi.value = "";
  sort.value = "";
  minPrice.value = 0;
  maxPrice.value = 50000000;
  minRange.value = 0;
  maxRange.value = 50000000;
  onFilter();
}
</script>

<style scoped>
/* filter card đẹp hơn */
.filter-card {
  border-radius: 20px;
  border: none;
  transition: all 0.3s ease;
}
.filter-card:hover {
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.08);
}

.filter-collapse {
  transition: max-height 0.5s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s ease;
  max-height: 1200px;
  opacity: 1;
  overflow: hidden;
  will-change: max-height, opacity;
}
.filter-collapsed {
  max-height: 0 !important;
  opacity: 0 !important;
  padding-top: 0 !important;
  padding-bottom: 0 !important;
  pointer-events: none;
}

/* product card */
.product-card img {
  height: 180px;
  object-fit: cover;
  transition: transform 0.4s ease;
}
.img-hover-wrap:hover img {
  transform: scale(1.05);
}
.product-card {
  border-radius: 16px;
  overflow: hidden;
  transition: transform 0.2s ease;
}
.product-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.08);
}

/* price slider */
.price-slider-wrap {
  position: relative;
  height: 36px;
}
.price-slider-wrap input[type="range"] {
  width: 100%;
  position: absolute;
  top: 0;
  background: transparent;
  pointer-events: auto;
  /* Remove default track color */
  -webkit-appearance: none;
  appearance: none;
}
.price-slider-wrap input[type="range"]::-webkit-slider-runnable-track {
  height: 6px;
  background: transparent;
}
.price-slider-wrap input[type="range"]::-moz-range-track {
  height: 6px;
  background: transparent;
}
.price-slider-wrap input[type="range"]::-ms-fill-lower,
.price-slider-wrap input[type="range"]::-ms-fill-upper {
  background: transparent;
}
.price-slider-wrap input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #2196f3;
  border: 3px solid #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
  cursor: pointer;
  position: relative;
  z-index: 2;
}
.price-slider-wrap input[type="range"]::-moz-range-thumb {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #2196f3;
  border: 3px solid #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
  cursor: pointer;
  position: relative;
  z-index: 2;
}
.price-slider-wrap input[type="range"]::-ms-thumb {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #2196f3;
  border: 3px solid #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
  cursor: pointer;
  position: relative;
  z-index: 2;
}
.price-slider-wrap input[type="range"]:focus {
  outline: none;
}
.range-track {
  height: 6px;
  border-radius: 6px;
  background: linear-gradient(90deg, #ff9a9e, #f6416c);
  top: 50%;
  left: 0;
  position: absolute;
  transform: translateY(-50%);
  z-index: 1;
}
</style>
