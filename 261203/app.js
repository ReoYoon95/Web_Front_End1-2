// API에서 받아온 전체 코인 목록을 담아둘 배열
let allCoins = [];
let coinSwiper = null;
let rateChart = null;
let currentFilter = 'all'; // 필터기본값 ('all', 'plus', 'minus')
let currentCurrency = 'krw';


// 페이지 열리면 바로 실행
$(document).ready(function () {
  getCoinData();

  // 새로고침 버튼 클릭 시 다시 불러오기
  $('#refresh-btn').on('click', function () {
    getCoinData();
  });

  // 통화 전환 버튼
  $('#currency-btn').on('click', function () {
    if (currentCurrency === 'krw') {
      currentCurrency = 'usd';
      $(this).text('💱 KRW(₩)로 보기');
      $('#price-header').text('현재가 (USD)');
    } else {
      currentCurrency = 'krw';
      $(this).text('💱 USD($)로 보기');
      $('#price-header').text('현재가 (KRW)');
    }
    getCoinData();
  });

  // 검색창에 글자 입력할 때마다 실시간 필터링
  $('#search-input').on('keyup', function () {
    renderCoinList();
  });

  // 필터 버튼 클릭 시 필터 변경. 상태값은 (전체 / 상승 / 하락)
  $('.filter-btn').on('click', function () {
    $('.filter-btn').removeClass('active');
    $(this).addClass('active');

    currentFilter = $(this).data('filter');
    renderCoinList();
  });
});

// 실시간 코드 조회함수
async function getCoinData() {
    const apiUrl = `https://api.coingecko.com/api/v3/coins/markets?vs_currency=${currentCurrency}&order=market_cap_desc&per_page=10&page=1`;

  try {
    // 데이터 불러오는 동안 로딩 문구 표시
    $('#main-content').hide();
    $('#status-box').text('⏳ 실시간 코인 시세를 불러오는 중입니다...').show();

    const response = await axios.get(apiUrl);
    allCoins = response.data;

    // 로딩 성공 시 안내 문구 숨기고 리스트 영역 보여주기
    $('#status-box').hide();
    $('#main-content').show();

    // 상단 슬라이더(상위 5개), 차트, 하단 전체 리스트 생성
    makeTopSlider(allCoins.slice(0, 5));
    makeRateChart(allCoins);
    renderCoinList();

  } catch (error) {
    // 통신 실패 또는 무료 API 요청 제한 시 에러 안내
    console.error('데이터 조회 실패:', error);
    $('#main-content').hide();
    $('#status-box').text('⚠️ 시세를 불러오지 못했습니다. (잠시 후 새로고침을 눌러주세요)').show();
  }
}

// 단위설정
function formatPrice(price) {
  if (currentCurrency === 'krw') {
    return '₩' + Math.round(price).toLocaleString();
  } else {
    return '$' + price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
}

// 슬라이더 생성함수
function makeTopSlider(topCoins) {
  const $slider = $('#top-coin-slider');
  $slider.empty();

  topCoins.forEach(function (coin) {
    const rate = coin.price_change_percentage_24h || 0;
    const rateClass = rate >= 0 ? 'plus' : 'minus';
    const rateSign = rate >= 0 ? '+' : '';

    const slideHtml = `
      <div class="swiper-slide">
        <div class="slide-left">
          <img src="${coin.image}" alt="${coin.name}">
          <div>
            <strong>${coin.name} (${coin.symbol.toUpperCase()})</strong>
            <div class="slide-price">${formatPrice(coin.current_price)}</div>
          </div>
        </div>
        <div class="${rateClass}">${rateSign}${rate.toFixed(2)}%</div>
      </div>
    `;
    $slider.append(slideHtml);
  });

  // 새로고침 시 기존 슬라이더가 겹치지 않게 초기화 후 다시 실행
  if (coinSwiper) {
    coinSwiper.destroy(true, true);
  }

  coinSwiper = new Swiper('.mySwiper', {
    slidesPerView: 1,
    spaceBetween: 16,
    breakpoints: {
      640: { slidesPerView: 2 },
      900: { slidesPerView: 3 }
    },
    autoplay: {
      delay: 3000,
      disableOnInteraction: false
    },
    pagination: {
      el: '.swiper-pagination',
      clickable: true
    }
  });
}

function renderCoinList() {
  const keyword = $('#search-input').val().trim().toLowerCase();

  // 필터링 (검색어 조건 + 상승/하락 필터 조건)
  const filteredCoins = allCoins.filter(function (coin) {
    const nameMatch = coin.name.toLowerCase().includes(keyword);
    const symbolMatch = coin.symbol.toLowerCase().includes(keyword);
    const isKeywordMatch = nameMatch || symbolMatch;

    const rate = coin.price_change_percentage_24h || 0;
    let isFilterMatch = true;

    if (currentFilter === 'plus') {
      isFilterMatch = rate >= 0;
    } else if (currentFilter === 'minus') {
      isFilterMatch = rate < 0;
    }

    return isKeywordMatch && isFilterMatch;
  });

  const $tbody = $('#coin-tbody');
  $tbody.empty();

  if (filteredCoins.length === 0) {
    $tbody.append('<tr><td colspan="3" style="text-align:center; padding:30px; color:#666;">검색된 코인이 없습니다.</td></tr>');
    return;
  }

  // 걸러진 코인 목록을 표(tr)로 만들어 화면에 추가
  filteredCoins.forEach(function (coin) {
    const rate = coin.price_change_percentage_24h || 0;
    const rateClass = rate >= 0 ? 'plus' : 'minus';
    const rateSign = rate >= 0 ? '+' : '';

    const rowHtml = `
      <tr>
        <td>
          <div class="coin-info">
            <img src="${coin.image}" alt="${coin.name}">
            <span>${coin.name} <small style="color:#666;">(${coin.symbol.toUpperCase()})</small></span>
          </div>
        </td>
        <td><strong>${formatPrice(coin.current_price)}</strong></td>
        <td class="${rateClass}">${rateSign}${rate.toFixed(2)}%</td>
      </tr>
    `;
    $tbody.append(rowHtml);
  });
}


function makeRateChart(coins) {
  const ctx = document.getElementById('rate-chart').getContext('2d');

  // X축 코인 심볼 (BTC, ETH...), Y축 등락률 숫자, 상승 빨강 / 하락 파랑 색상 배열 생성
  const labels = coins.map(function (coin) {
    return coin.symbol.toUpperCase();
  });

  const rates = coins.map(function (coin) {
    return Number((coin.price_change_percentage_24h || 0).toFixed(2));
  });

  const barColors = rates.map(function (rate) {
    return rate >= 0 ? 'rgba(220, 38, 38, 0.8)' : 'rgba(37, 99, 235, 0.8)';
  });

  // 새로고침 시 기존 차트 초기화
  if (rateChart) {
    rateChart.destroy();
  }

  rateChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{
        label: '24시간 등락률 (%)',
        data: rates,
        backgroundColor: barColors,
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        }
      },
      scales: {
        x: {
          ticks: {
            autoSkip: false,
            maxRotation: 0,
            font: { size: 11 }
          }
        },
        y: {
          suggestedMin: -5, 
          suggestedMax: 5,
          ticks: {
            callback: function (value) {
              return value + '%';
            }
          }
        }
      }
    }
  });
}