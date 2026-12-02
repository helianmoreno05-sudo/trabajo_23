// Visual Crossing pide una API key, por eso uso Open-Meteo que es gratis y no necesita key
let inputCiudad = document.getElementById("ciudad");
let estado = document.getElementById("estado");

// aqui guardo la ultima ubicacion para poder refrescar
let latitud = null;
let longitud = null;
let nombreLugar = "";

document.getElementById("btnBuscar").addEventListener("click", buscarCiudad);

inputCiudad.addEventListener("keydown", function (e) {
    if (e.key == "Enter") {
        buscarCiudad();
    }
});

document.getElementById("btnRefrescar").addEventListener("click", function () {
    if (latitud != null) {
        traerClima();
    }
});

// al abrir la pagina usa la ubicacion del usuario
if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
        function (pos) {
            latitud = pos.coords.latitude;
            longitud = pos.coords.longitude;
            nombreLugar = "Tu ubicacion";
            traerClima();
        },
        function () {
            estado.textContent = "No se pudo obtener tu ubicacion, busca una ciudad";
        }
    );
} else {
    estado.textContent = "Busca una ciudad";
}

function buscarCiudad() {
    let ciudad = inputCiudad.value.trim();
    if (ciudad == "") {
        return;
    }

    estado.textContent = "Buscando...";

    fetch("https://geocoding-api.open-meteo.com/v1/search?count=1&language=es&name=" + ciudad)
        .then(function (respuesta) {
            return respuesta.json();
        })
        .then(function (datos) {
            if (!datos.results) {
                estado.textContent = "No se encontro esa ciudad";
                return;
            }

            let lugar = datos.results[0];
            latitud = lugar.latitude;
            longitud = lugar.longitude;
            nombreLugar = lugar.name + ", " + lugar.country;
            traerClima();
        })
        .catch(function () {
            estado.textContent = "Error al buscar la ciudad";
        });
}

function traerClima() {
    estado.textContent = "Cargando clima...";

    let url = "https://api.open-meteo.com/v1/forecast?latitude=" + latitud + "&longitude=" + longitud +
        "&current=temperature_2m,weather_code,wind_speed_10m,precipitation_probability" +
        "&hourly=temperature_2m,weather_code,precipitation_probability,wind_speed_10m" +
        "&past_days=1&forecast_days=2&timezone=auto";

    fetch(url)
        .then(function (respuesta) {
            return respuesta.json();
        })
        .then(function (datos) {
            estado.textContent = "";
            mostrarActual(datos.current);
            mostrarHoras(datos.hourly, datos.current.time);
        })
        .catch(function () {
            estado.textContent = "Error al cargar el clima";
        });
}

function mostrarActual(actual) {
    document.getElementById("actual").classList.remove("oculto");
    document.getElementById("lugar").textContent = nombreLugar;
    document.getElementById("icono").textContent = emoji(actual.weather_code);
    document.getElementById("temperatura").textContent = Math.round(actual.temperature_2m) + "°C";
    document.getElementById("descripcion").textContent = descripcion(actual.weather_code);
    document.getElementById("viento").textContent = actual.wind_speed_10m + " km/h";
    document.getElementById("lluvia").textContent = actual.precipitation_probability + "%";
}

function mostrarHoras(horas, ahora) {
    let antes = document.getElementById("antes");
    let despues = document.getElementById("despues");
    antes.innerHTML = "";
    despues.innerHTML = "";

    document.getElementById("tituloAntes").classList.remove("oculto");
    document.getElementById("tituloDespues").classList.remove("oculto");

    // buscar la posicion de la hora actual
    let posicion = 0;
    for (let i = 0; i < horas.time.length; i++) {
        if (horas.time[i] <= ahora) {
            posicion = i;
        }
    }

    // 24 horas antes
    for (let i = posicion - 24; i < posicion; i++) {
        antes.appendChild(crearHora(horas, i));
    }

    // 24 horas despues
    for (let i = posicion + 1; i <= posicion + 24; i++) {
        despues.appendChild(crearHora(horas, i));
    }
}

function crearHora(horas, i) {
    let div = document.createElement("div");
    div.className = "hora";

    // la hora viene asi: 2026-11-30T14:00, me quedo con 14:00
    let hora = horas.time[i].split("T")[1];

    div.innerHTML = `
        <p><b>${hora}</b></p>
        <p class="emoji">${emoji(horas.weather_code[i])}</p>
        <p>${Math.round(horas.temperature_2m[i])}°C</p>
        <p>💧 ${horas.precipitation_probability[i]}%</p>
        <p>💨 ${Math.round(horas.wind_speed_10m[i])} km/h</p>
    `;
    return div;
}

// los codigos del clima de Open-Meteo
function descripcion(codigo) {
    if (codigo == 0) return "Soleado";
    if (codigo <= 2) return "Parcialmente nublado";
    if (codigo == 3) return "Nublado";
    if (codigo <= 48) return "Niebla";
    if (codigo <= 57) return "Llovizna";
    if (codigo <= 67) return "Lluvia";
    if (codigo <= 77) return "Nieve";
    if (codigo <= 82) return "Aguaceros";
    if (codigo <= 86) return "Nevadas";
    return "Tormenta";
}

function emoji(codigo) {
    if (codigo == 0) return "☀️";
    if (codigo <= 2) return "⛅";
    if (codigo == 3) return "☁️";
    if (codigo <= 48) return "🌫️";
    if (codigo <= 67) return "🌧️";
    if (codigo <= 77) return "❄️";
    if (codigo <= 82) return "🌦️";
    if (codigo <= 86) return "🌨️";
    return "⛈️";
}
