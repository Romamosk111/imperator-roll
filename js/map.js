
// ==========================================
// ИМПЕРАТОР РОЛЛ — КАРТА ФИЛИАЛОВ
// Геокодер API больше не используется.
// ==========================================

const pickupAddresses = [
  {
    value: "Связистов, 113а",
    address: "Связистов, 113а, Новосибирск",
    coordinates: [54.967432, 82.838534]
  },
  {
    value: "Забалуева, 49 к1",
    address: "Забалуева, 49 к1, Новосибирск",
    coordinates: [54.988465, 82.809149]
  },
  {
    value: "1-й Порт-Артурский переулок, 80",
    address: "1-й Порт-Артурский переулок, 80, Новосибирск",
    coordinates: [54.984491, 82.801777]
  },
  {
    value: "Космическая, 21 к2",
    address: "Космическая, 21 к2, Новосибирск",
    coordinates: [54.988526, 82.898898]
  }
];

let pickupMap = null;
let mapInitialized = false;
let userMarker = null;

const pickupMarkers = [];

// ==========================================
// ПЕРЕХОД К ВЫБРАННОМУ ФИЛИАЛУ
// ==========================================

function focusPickupPoint(index) {
  const point = pickupMarkers[index];

  if (!point || !pickupMap) return;

  pickupMap.setCenter(point.coordinates, 16, {
    duration: 400
  });

  point.marker.balloon.open();
}

// ==========================================
// СОЗДАНИЕ ЧЕТЫРЁХ МАРКЕРОВ
// ==========================================

function addPickupMarkers() {
  pickupAddresses.forEach((point, index) => {
    const marker = new ymaps.Placemark(
      point.coordinates,
      {
        balloonContentHeader: "Император Ролл",
        balloonContentBody: point.address,
        hintContent: point.value
      },
      {
        preset: "islands#redDotIcon"
      }
    );

    pickupMap.geoObjects.add(marker);

    pickupMarkers[index] = {
      marker: marker,
      coordinates: point.coordinates
    };
  });

  // Показываем все четыре точки на карте
  const bounds = pickupMap.geoObjects.getBounds();

  if (bounds) {
    pickupMap.setBounds(bounds, {
      checkZoomRange: true,
      zoomMargin: 45,
      duration: 400
    });
  }

  console.log("Карта: добавлено точек самовывоза:", pickupMarkers.length);

  const pickupSelect = document.getElementById("pickupPoint");

  if (pickupSelect) {
    const selectedIndex = pickupAddresses.findIndex(
      point => point.value === pickupSelect.value
    );

    if (selectedIndex !== -1) {
      focusPickupPoint(selectedIndex);
    }
  }
}

// ==========================================
// ИНИЦИАЛИЗАЦИЯ КАРТЫ
// ==========================================

function initPickupMap() {
  const mapElement = document.getElementById("pickupMap");
  const pickupFields = document.getElementById("pickupFields");

  if (!mapElement || !pickupFields) return;
  if (pickupFields.hidden) return;

  if (mapInitialized) {
    pickupMap.container.fitToViewport();
    return;
  }

  if (typeof ymaps === "undefined") {
    console.error("Яндекс Карты не загрузились. Проверь JavaScript API.");
    return;
  }

  mapInitialized = true;

  pickupMap = new ymaps.Map("pickupMap", {
    center: [54.978, 82.84],
    zoom: 11,
    controls: [
      "zoomControl",
      "fullscreenControl"
    ]
  });

  pickupMap.behaviors.enable([
    "drag",
    "scrollZoom"
  ]);

  addPickupMarkers();

  // ========================================
  // ВЫБОР ФИЛИАЛА ЧЕРЕЗ СПИСОК
  // ========================================

  const pickupSelect = document.getElementById("pickupPoint");

  if (pickupSelect && !pickupSelect.dataset.mapListener) {
    pickupSelect.dataset.mapListener = "true";

    pickupSelect.addEventListener("change", () => {
      const index = pickupAddresses.findIndex(
        point => point.value === pickupSelect.value
      );

      if (index !== -1) {
        focusPickupPoint(index);
      }
    });
  }

  // ========================================
  // МОЁ МЕСТОПОЛОЖЕНИЕ
  // ========================================

  const locateButton = document.getElementById("locateMeButton");

  if (locateButton && !locateButton.dataset.mapListener) {
    locateButton.dataset.mapListener = "true";

    locateButton.addEventListener("click", () => {
      if (!navigator.geolocation) {
        alert("Ваш браузер не поддерживает определение местоположения.");
        return;
      }

      locateButton.disabled = true;
      locateButton.textContent = "Определяем местоположение...";

      navigator.geolocation.getCurrentPosition(
        position => {
          const coordinates = [
            position.coords.latitude,
            position.coords.longitude
          ];

          pickupMap.setCenter(coordinates, 15, {
            duration: 400
          });

          if (userMarker) {
            pickupMap.geoObjects.remove(userMarker);
          }

          userMarker = new ymaps.Placemark(
            coordinates,
            {
              balloonContent: "Вы находитесь здесь",
              hintContent: "Ваше местоположение"
            },
            {
              preset: "islands#blueCircleDotIcon"
            }
          );

          pickupMap.geoObjects.add(userMarker);
          userMarker.balloon.open();

          locateButton.disabled = false;
          locateButton.textContent = "Моё местоположение";
        },

        error => {
          console.error("Ошибка геолокации:", error);

          alert(
            "Не удалось определить местоположение. Разрешите браузеру доступ к геолокации."
          );

          locateButton.disabled = false;
          locateButton.textContent = "Моё местоположение";
        },

        {
          enableHighAccuracy: true,
          timeout: 10000
        }
      );
    });
  }

  setTimeout(() => {
    pickupMap.container.fitToViewport();
  }, 200);
}

// ==========================================
// ОТСЛЕЖИВАНИЕ ОТКРЫТИЯ САМОВЫВОЗА
// ==========================================

function watchPickupFields() {
  const pickupFields = document.getElementById("pickupFields");

  if (!pickupFields) return;

  const observer = new MutationObserver(() => {
    if (!pickupFields.hidden) {
      setTimeout(initPickupMap, 150);
    }
  });

  observer.observe(pickupFields, {
    attributes: true,
    attributeFilter: ["hidden"]
  });

  if (!pickupFields.hidden) {
    setTimeout(initPickupMap, 150);
  }
}

// ==========================================
// ЗАПУСК
// ==========================================

function startPickupMap() {
  watchPickupFields();

  if (typeof ymaps !== "undefined") {
    ymaps.ready(() => {
      const pickupFields = document.getElementById("pickupFields");

      if (pickupFields && !pickupFields.hidden) {
        initPickupMap();
      }
    });
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startPickupMap);
} else {
  startPickupMap();
}