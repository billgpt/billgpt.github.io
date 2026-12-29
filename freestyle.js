// Coordinates are in a 108 × 54 lane. The waterline crosses the lower lens.
const lane = document.querySelector('#lane');
const canvas = lane.querySelector('canvas');
const pixel = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
    && new URLSearchParams(location.search).get('swimmer') === 'pixel';
lane.toggleAttribute('data-pixel', pixel);
if (pixel) {
    canvas.width = 54;
    canvas.height = 27;
}
const ctx = canvas.getContext('2d');
const skin = '#ffba88', cap = '#8eff16', pink = '#ff1687';
const ink = '#102b49', foam = '#b4faff', aqua = '#44d9f2';

// Early recovery, forward swing, extension and underwater pull.
// The far arm follows the same path half a cycle later.
const arms = [
    [[56,22],[43,6],[30,17],[27,20]],
    [[56,22],[70,4],[88,14],[93,18]],
    [[56,27],[78,32],[98,29],[104,29]],
    [[56,25],[62,39],[46,45],[40,45]]
];

function stroke(points, width, color) {
    ctx.fillStyle = ctx.strokeStyle = color;
    if (pixel) {
        // Stamp whole cells along each segment to keep the sprite edges sharp.
        const size = Math.max(1, Math.round(width / 2));
        for (let i = 1; i < points.length; i++) {
            const [x,y] = points[i-1], [u,v] = points[i];
            const steps = Math.max(Math.abs(u-x), Math.abs(v-y), 1);
            for (let j = 0; j <= steps; j++) {
                ctx.fillRect(Math.round((x+(u-x)*j/steps-size)/2),
                    Math.round((y+(v-y)*j/steps-size)/2), size, size);
            }
        }
        return;
    }
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.lineWidth = width;
    ctx.beginPath();
    for (const [x,y] of points) ctx.lineTo(x,y);
    ctx.stroke();
}

function shape(d, color) {
    ctx.fillStyle = color;
    ctx.fill(new Path2D(d));
}

function roundedHead(breath) {
    if (breath) {
        shape('M61 22 Q61 10 74 10 Q86 10 86 22 Q86 34 73 34 Q61 33 61 22',skin);
        shape('M63 15 C67 4 86 5 88 19 Q90 31 78 34 Q83 23 79 15 Q73 11 63 15',cap);
        stroke([[72,10],[76,10],[80,12]],2,'#dcff84');
        shape('M75 16 Q74 11 69 8.5 Q70.5 7.8 72.5 7.7 Q77 10 77.5 16 Z',ink);
        stroke([[76,17],[76,27]],2,ink);
        for (const y of [17,27]) {
            stroke([[75,y],[77,y]],9,ink);
            stroke([[75,y],[77,y]],5,'#3999ff');
            stroke([[75,y],[76,y-1]],1.8,'white');
        }
        stroke([[66,20],[66,21]],3.5,'#853e45');
        stroke([[69,16],[69,17]],2,'#ff8069');
    } else {
        shape('M62 24 Q62 12 75 12 Q86 13 86 25 L82 32 L77 35 L74 34 Q64 36 62 24',skin);
        shape('M61 24 C59 8 80 5 86 17 Q89 22 86 28 Q79 24 75 24 Q67 23 61 24',cap);
        stroke([[67,15],[71,13],[75,13]],2,'#dfff86');
        stroke([[71,12],[78,27]],2.5,ink);
        stroke([[78,28],[81,28]],8,ink);
        stroke([[78,28],[81,28]],4,'#45baff');
        stroke([[79,27],[80,27]],1.5,'white');
        stroke([[68,29],[69,29]],2,'#ff8069');
    }
}

const faces = [
    [
        '....gggggg...',
        '..ggglllggg..',
        '.ggggggggggg.',
        '.gggggggggngg',
        '...sssnnnnngg',
        '.sssssnwbnn.g',
        'sssrssnbbnss.',
        'snsssssnnsss.',
        'snsssssnssss.',
        '.sssssnbbnss.',
        '..ssssnwbns..',
        '...sssnnnn...',
        '.....sss.....'
    ], [
        '....ggggg....',
        '..gglllnggg..',
        '.ggggggngggg.',
        'ggggggggngggg',
        'ggggggggngggg',
        'gggggggggnggg',
        'gggssssssnggg',
        '.ssssssnnnnns',
        '..ssrrsnwbbn.',
        '...ssssnbbbn.',
        '....sssnnnn..',
        '......ss.....'
    ]
];
function pixelHead(breath) {
    const palette = {g:cap,l:'#dcff84',s:skin,n:ink,b:'#409aff',w:'white',r:'#ff796d'};
    faces[breath ? 0 : 1].forEach((row,y) => {
        [...row].forEach((cell,x) => {
            if (cell === '.') return;
            ctx.fillStyle = palette[cell];
            ctx.fillRect(31+x,(breath ? 4 : 6)+y,1,1);
        });
    });
}

function draw(frame) {
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    if (!pixel) ctx.scale(4,4);
    // Keep the water behind the swimmer so it never recolors a limb.
    if (pixel) {
        ctx.fillStyle = '#00aacf66';
        ctx.fillRect(1,12,52,4);
        ctx.fillRect(5,16,39,2);
        if (frame%2) ctx.fillRect(18,18,15,6);
    } else {
        shape('M1 25 Q12 21 23 25 T46 25 T69 25 T92 25 L107 25 Q103 34 82 35 Q75 39 63 39 Q10 38 1 25','#00aacf66');
    }

    const kick = frame % 2 ? 1 : -1;
    const arm = phase => {
        stroke(arms[phase],6,skin);
        stroke(arms[phase].slice(2),4,skin);
    };
    arm((frame+2)%4);
    for (const side of [-1,1]) {
        const lift = side*kick;
        stroke([[34,29],[20,29+lift*3],[10,30+lift*6],[5,29+lift*7]],5,skin);
        stroke([[34,29],[23,29+lift*2]],8,skin);
    }
    stroke([[34,28],[55,24],[65,24]],10,skin);
    if (pixel) {
        stroke([[34,28],[38,28],[50,26]],12,pink);
        stroke([[46,22],[56,20]],4,pink);
        stroke([[32,24],[40,24]],2,'#ff83ba');
    } else {
        shape('M28 25 Q31 20 40 22 L51 20 Q58 15 61 21 L58 22 Q54 20 53 24 L56 30 Q46 31 39 34 Q36 27 28 25',pink);
        stroke([[33,23],[38,23]],2,'#ff95bf');
    }
    if (pixel) pixelHead(frame===0);
    else roundedHead(frame===0);
    arm(frame);

    // Only the small surface ripples and spray cross the swimmer.
    const offset = frame%2*4;
    stroke([[4,24-offset],[10,25],[17,24]],2,foam);
    stroke([[22+offset,26],[29+offset,25],[34+offset,25]],2,aqua);
    stroke([[57,25],[61,24],[66,25]],2,foam);
    stroke([[85-offset,25],[92-offset,24],[99-offset,25]],2,foam);
    stroke([[13+offset,35],[23+offset,35]],2,aqua);
    stroke([[69-offset,37],[77-offset,37]],2,aqua);
    stroke([[6,17+offset],[5,16+offset]],3,aqua);
    stroke([[13,18-offset],[14,18-offset]],2,foam);
    if (frame!==0) stroke([[71,40],[72,40]],2,foam);
}

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let paused = reduced.matches;
let elapsed = 0, lastTime, request, previousFrame;
let distance = 0;
function render() {
    const frame = Math.floor(elapsed/300)%4;
    if (frame !== previousFrame) draw(frame);
    previousFrame = frame;

    const lap = elapsed / (1200 * Math.max(1,Math.round(distance/70)));
    const right = Math.floor(lap)%2 === 0;
    const progress = lap%1;
    const x = distance * (right ? progress : 1-progress);
    canvas.style.transform = `translate(${x}px,-50%) scaleX(${right ? 1 : -1})`;
}
function swim(time) {
    // The first frame can predate performance.now() at startup or resume.
    if (lastTime !== undefined) elapsed += Math.max(0, Math.min(time-lastTime,100));
    lastTime = time;
    render();
    request = requestAnimationFrame(swim);
}
function syncPlayback() {
    cancelAnimationFrame(request);
    lastTime = undefined;
    if (!paused && !document.hidden) request = requestAnimationFrame(swim);
}
function play(value) {
    paused = !value;
    lane.setAttribute('aria-label',paused ? 'Play swimmer' : 'Pause swimmer');
    syncPlayback();
}
lane.hidden = false;
function resizeLane() {
    distance = lane.clientWidth - canvas.clientWidth;
    render();
}
new ResizeObserver(resizeLane).observe(lane);
resizeLane();
lane.addEventListener('click',() => play(paused));
reduced.addEventListener('change',() => play(!reduced.matches));
document.addEventListener('visibilitychange', syncPlayback);
window.addEventListener('pageshow', syncPlayback);
play(!paused);
