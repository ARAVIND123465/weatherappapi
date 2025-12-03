// ---------- CANVAS ANIMATION ----------
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;
let particles = [];
const particleCount = 100;
const maxDistance = 150;
const mouse = { x: null, y: null, radius: 150 };

class Particle {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.vx = (Math.random() - 0.5) * 2;
        this.vy = (Math.random() - 0.5) * 2;
        this.radius = 2;
        this.angle = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.02;
    }
    
    update() {
        this.angle += this.rotationSpeed;
        this.vx += Math.cos(this.angle) * 0.1;
        this.vy += Math.sin(this.angle) * 0.1;
        
        if (mouse.x && mouse.y) {
            const dx = mouse.x - this.x;
            const dy = mouse.y - this.y;
            const dist = Math.sqrt(dx*dx+dy*dy);
            if(dist < mouse.radius){
                const force = (mouse.radius - dist)/mouse.radius;
                const angle = Math.atan2(dy, dx);
                this.vx -= Math.cos(angle) * force*2;
                this.vy -= Math.sin(angle) * force*2;
            }
        }
        
        this.x += this.vx;
        this.y += this.vy;
        this.vx *= 0.99; 
        this.vy *= 0.99;
        
        if(this.x<0) this.x=canvas.width; 
        if(this.x>canvas.width) this.x=0;
        if(this.y<0) this.y=canvas.height; 
        if(this.y>canvas.height) this.y=0;
    }
    
    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI*2);
        ctx.fillStyle='#666'; 
        ctx.fill();
    }
}

function initParticles(){ 
    particles=[]; 
    for(let i=0; i<particleCount; i++){
        particles.push(new Particle());
    }
}

function connectParticles(){ 
    for(let i=0; i<particles.length; i++){
        for(let j=i+1; j<particles.length; j++){
            const dx=particles[i].x-particles[j].x;
            const dy=particles[i].y-particles[j].y;
            const d=Math.sqrt(dx*dx+dy*dy); 
            if(d<maxDistance){
                ctx.strokeStyle=`rgba(255,255,255,${(1-(d/maxDistance))*0.4})`; 
                ctx.fillStyle=(255, 255, 255, 0.8);
                ctx.lineWidth=(1-(d/maxDistance))*2; 
                ctx.beginPath();
                ctx.moveTo(particles[i].x,particles[i].y);
                ctx.lineTo(particles[j].x,particles[j].y);
                ctx.stroke();
            }
        }
    }
}

function animateCanvas(){ 
    ctx.clearRect(0,0,canvas.width,canvas.height); 
    particles.forEach(p=>{p.update();p.draw();}); 
    connectParticles(); 
    requestAnimationFrame(animateCanvas);
}

window.addEventListener('mousemove',(e)=>{mouse.x=e.x;mouse.y=e.y;});
window.addEventListener('mouseout',()=>{mouse.x=null;mouse.y=null;});
window.addEventListener('resize',()=>{
    canvas.width=window.innerWidth;
    canvas.height=window.innerHeight;
    initParticles();
});

initParticles(); 
animateCanvas();

// ---------- WEATHER APP ----------
const cityInput = document.querySelector('.city-input');
const searchbtn = document.querySelector('.search-btn');
const weatherInfoSection = document.querySelector('.weather-info');
const notFoundSection = document.querySelector('.not-found');
const searchCitySection = document.querySelector('.search-city');
const countryTxt = document.querySelector('.country-txt');
const tempTxt = document.querySelector('.temp-txt');
const conditionTxt = document.querySelector('.condition-txt');
const humidityValueTxt = document.querySelector('.humidity-value-txt');
const windValueTxt = document.querySelector('.wind-value-txt');
const weatherSummaryImg = document.querySelector('.weather-summary-img');
const currentDateTxt = document.querySelector('.current-date-txt');
const forecastContainer = document.querySelector('.forecast-item-container');

const apiKey = 'a6cbad9e822e4ef79d46a0f35f23b6da';

function getCurrentDate(){ 
    return new Date().toLocaleDateString('en-GB',{weekday:'short',day:'2-digit',month:'short'});
}

function getWeathericon(id){ 
    if(id<=232) return 'thunderstorm.svg'; 
    if(id<=321) return 'drizzle.svg'; 
    if(id<=531) return 'rain.svg'; 
    if(id<=622) return 'snow.svg'; 
    if(id<=781) return 'atmosphere.svg'; 
    if(id===800) return 'clear.svg'; 
    return 'clouds.svg';
}

async function getFetchData(endPoint, cityOrCoords){
    let url = '';
    if(typeof cityOrCoords==='string'){
        url=`https://api.openweathermap.org/data/2.5/${endPoint}?q=${cityOrCoords}&appid=${apiKey}&units=metric`;
    } else {
        url=`https://api.openweathermap.org/data/2.5/${endPoint}?lat=${cityOrCoords.lat}&lon=${cityOrCoords.lon}&appid=${apiKey}&units=metric`;
    }
    const res=await fetch(url); 
    return res.json();
}

async function updateWeatherInfo(cityOrCoords){
    const weatherData = await getFetchData('weather', cityOrCoords);
    
    if(weatherData.cod != 200){
        showDisplaySection(notFoundSection); 
        return;
    }
    
    const { name: country, main:{ temp, humidity }, weather:[{id, main}], wind:{ speed }}=weatherData;
    
    countryTxt.textContent=country; 
    tempTxt.textContent=Math.round(temp)+'°C'; 
    conditionTxt.textContent=main; 
    humidityValueTxt.textContent=humidity+'%'; 
    windValueTxt.textContent=speed+' m/s'; 
    currentDateTxt.textContent=getCurrentDate(); 
    weatherSummaryImg.src=getWeathericon(id);
    
    showDisplaySection(weatherInfoSection); 
    updateForecast(cityOrCoords);
}

async function updateForecast(cityOrCoords){
    const forecastData = await getFetchData('forecast', cityOrCoords);
    forecastContainer.innerHTML='';
    const targetTime = '12:00:00'; 
    const today = new Date().toISOString().split('T')[0];
    
    forecastData.list.forEach(item=>{ 
        if(item.dt_txt.includes(targetTime)&&!item.dt_txt.includes(today)){ 
            addForecastItem(item); 
        }
    });
}

function addForecastItem(item){
    const { dt_txt, main:{ temp }, weather:[{ id }] }=item;
    const day = new Date(dt_txt).toLocaleDateString('en-GB',{ weekday:'short'});
    const dateResult = new Date(dt_txt).toLocaleDateString('en-GB',{ day:'2-digit', month:'short'});
    const html=`<div class="forecast-item"><h5 class="forecast-day">${day}, ${dateResult}</h5><img src="${getWeathericon(id)}" class="forecast-item-img"><h5 class="forecast-item-temp">${Math.round(temp)}°C</h5></div>`;
    forecastContainer.insertAdjacentHTML('beforeend', html);
}

function showDisplaySection(active){
    [weatherInfoSection, searchCitySection, notFoundSection].forEach(sec=>sec.style.display='none');
    active.style.display='flex';
}

searchbtn.addEventListener('click',()=>{ 
    const city=cityInput.value.trim(); 
    if(city) updateWeatherInfo(city); 
    cityInput.value='';
});

cityInput.addEventListener('keydown',e=>{ 
    if(e.key==='Enter' && cityInput.value.trim()!==''){ 
        updateWeatherInfo(cityInput.value.trim()); 
        cityInput.value=''; 
    }
});

window.addEventListener('load',()=>{
    if(navigator.geolocation){
        navigator.geolocation.getCurrentPosition(
            pos=>updateWeatherInfo({ lat:pos.coords.latitude, lon:pos.coords.longitude }),
            err=>showDisplaySection(searchCitySection)
        );
    } else {
        showDisplaySection(searchCitySection);
    }
});










