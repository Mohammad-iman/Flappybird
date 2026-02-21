var cvs = document.getElementById("Mycanvas");
var ctx = cvs.getContext("2d");

var frames = 0;
var DEGREE = Math.PI / 180;

var mainImage = new Image();
mainImage.src = "flappy.images/original.png"
var removedTrex = new Image();
removedTrex.src = "flappy.images/removedTrex.png"
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
var states= {
    current :0,
    getReady :0,
    game :1,
    over :2,
    end :3
}
document.addEventListener("click" ,clickHandler);
document.addEventListener("keydown", function(e){
    if(e.which == 32){
        clickHandler();
    }
})

function clickHandler(){
switch (states.current) {
    case states.getReady:
        states.current = states.game
        break;
    case states.game:
        FLAP.play();
        bird.flap();
        break;
    case states.over:
        states.current = states.getReady
        bird.rotation = 0;
        bird.speed = 0;
        score.value = 0;
        pipes.extraPos = [];
        pipes.position = [];
        break;
        case states.end:
        pipes.extraPos = [];
        pipes.position = [];
        break;
}
}
/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
var FLAP = new Audio("flappy.voices/wing.mp3")
var SCORE = new Audio("flappy.voices/score.mp3")
var DIE = new Audio("flappy.voices/lose.mp3")
var HIT = new Audio("flappy.voices/hit.mp3")
var ROAR = new Audio("flappy.voices/Lion-Roar-1.mp3")
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
var bg ={
    Sx : 0,
    Sy :0,
    w :275,
    h :226,
    x :0,
    y : cvs.height - 226,
draw : function(){
    ctx.drawImage(mainImage,this.Sx,this.Sy,this.w,this.h,this.x,this.y,this.w,this.h)
    ctx.drawImage(mainImage,this.Sx,this.Sy,this.w,this.h,this.x + this.w,this.y,this.w,this.h)
}
}

var fg ={
    Sx :276,
    Sy :0,
    w :224,
    h :112,
    x :0,
    dx :2,
    y : cvs.height - 112,
draw : function(){
    ctx.drawImage(mainImage,this.Sx,this.Sy,this.w,this.h,this.x,this.y,this.w,this.h)
    ctx.drawImage(mainImage,this.Sx,this.Sy,this.w,this.h,this.x + this.w,this.y,this.w,this.h)
},

update : function(){
    if (states.current == states.game) {
        this.x = (this.x - this.dx) % (this.w/2);
    }
}
}

var getReady ={
    Sx :0,
    Sy :228,
    w :173,
    h :152,
    x :cvs.width/2 - 173/2,
    y : 80,
draw : function(){
    if(states.current == states.getReady){
    ctx.drawImage(mainImage,this.Sx,this.Sy,this.w,this.h,this.x,this.y,this.w,this.h)
    }
}
}

var gameOver ={
    Sx :175,
    Sy :228,
    w :225,
    h :282,
    x :cvs.width/2 - 225/2,
    y : 98,
draw : function(){
    if(states.current == states.over){
    ctx.drawImage(mainImage,this.Sx,this.Sy,this.w,this.h,this.x,this.y,this.w,this.h)
    }
}
}

var bird ={
    animation : [
        {Sx: 276 ,Sy: 112},
        {Sx: 276 ,Sy: 139},
        {Sx: 276 ,Sy: 164},
        {Sx: 276 ,Sy: 139}
    ],
    w :34,
    h :26,
    x :50,
    y :150,
    rotation :0,
    speed :0,
    gravity :0.25,
    jump : 4.6,
    animationIndex : 0,
    radius :12,
    yRadius : 13,
draw : function(){
    let bird = this.animation[this.animationIndex]
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);
    ctx.drawImage(mainImage,bird.Sx,bird.Sy,this.w,this.h, - this.w/2, - this.h/2,this.w,this.h)
    ctx.restore();

},
update : function(){
    var period = states.current == states.getReady ? 10 : 5;
    this.animationIndex += frames % period == 0 ? 1 : 0;
    this.animationIndex = this.animationIndex % 4

    if(states.current == states.getReady){
        this.y = 150;
    }else{
        this.speed += this.gravity;
        this.y += this.speed;
    if (this.speed < this.jump) {
        this.rotation = -25 * DEGREE;
    } else {
        this.rotation = 90 * DEGREE;
        }
    if(states.current == states.end){
        this.speed > this.jump;
        this.rotation = 0 * DEGREE;
    }
    }

    if (this.y + this.h/2 >= cvs.height - 112) {
        this.y = cvs.height - 112 - this.h/2
        this.animationIndex = 1;
        if(states.current == states.game){
        DIE.play();
        states.current = states.over;
        }
    }
    if (this.y - this.h/2 <= 0) {
        states.current = states.over
        DIE.play();
    }
},

flap : function(){
    this.speed = -this.jump
}
}

let pipes = {
    top : {
        Sx : 553,
        Sy : 0
    },
    bottom : {
        Sx : 502,
        Sy : 0
    },
    w : 53 ,
    h : 400 ,
    dx : 2 ,
    gap : 120 ,
    extraPos : [],
    position : [],
    maxYpos : -150,

    draw : function(){
        for(let i = 0; i < this.position.length; i++){
            let p = this.position[i]

            let topYpos = p.y;
            let bottomYpos = p.y + this.h + this.gap;

            ctx.drawImage(mainImage,this.top.Sx,this.top.Sy,this.w,this.h,p.x,topYpos,this.w,this.h)
            ctx.drawImage(mainImage,this.bottom.Sx,this.bottom.Sy,this.w,this.h,p.x,bottomYpos,this.w,this.h)
        }
    },
    update : function(){
        if(states.current != states.game)return;
        if (frames % 100 == 0){
            this.position.push({
                x : cvs.width,
                y : this.maxYpos * (Math.random() +1)
        })
        }
        for(let i = 0; i < this.position.length; i++){
            let p = this.position[i]
            p.x -= this.dx
  
        let bottomPipesPos = p.y + this.h + this.gap;

        if (bird.x + bird.radius > p.x && bird.x - bird.radius < p.x + this.w && bird.y - bird.yRadius < p.y + this.h && bird.y + bird.yRadius > p.y) {
            HIT.play();
            states.current = states.over;
        }

        if (bird.x + bird.radius > p.x && bird.x - bird.radius < p.x + this.w && bird.y - bird.yRadius < bottomPipesPos + this.h && bird.y + bird.yRadius > bottomPipesPos) {
            HIT.play();
            states.current = states.over;
        }

        if (p.x + this.w <= 0) {
            this.position.shift();
            score.value += 1
            SCORE.play();
            score.best = Math.max(score.value ,score.best);
        }
        if (score.value == 10) {
            pipes.position = [];
        }
        if(states.current != states.game)return;
        if (frames % 100 == 0){
            this.extraPos.push({
                x : cvs.width,
                y : this.maxYpos * (Math.random() +1)
        })
        }
        if (this.extraPos.length == 22) {
            states.current = states.end;
            ROAR.play();
        }
        }
    }
}

var score = {
    best : 0,
    value : 0,
    draw : function(){
           ctx.fillStyle = "#fff"
            ctx.strokeStyle = "#000"
        if (states.current == states.game) {
            ctx.lineWidth = 2;
            ctx.font = "35px IMPACT"

            ctx.fillText(this.value,cvs.width/2,50)
            ctx.strokeText(this.value,cvs.width/2,50)

        }else if(states.current == states.over){
            ctx.font = "25px IMPACT"

            ctx.fillText(this.value,225,198)
            ctx.strokeText(this.value,225,198)

            ctx.fillText(this.best,225,240)
            ctx.strokeText(this.best,225,240)
        }
    }
}
var dx = 2
var Trex = {
    Sx :0,
    Sy :0,
    w :245,
    h :326,
    scale: 122,
    x :cvs.width,
    y :cvs.height -112 - 150,

    draw : function(){
        ctx.drawImage(removedTrex,this.Sx,this.Sy,this.w,this.h,this.x,this.y,122,163)
    },
    update : function(){
        if (states.current == states.end) {
            this.x -= dx;
        }
        if(this.x + this.scale < cvs.width){
            dx = 0;
        }
    }
}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////


function update(){
    bird.update();
    fg.update();
    pipes.update();
    Trex.update();
}

function draw(){
    ctx.fillStyle = "aqua";
    ctx.fillRect(0,0,cvs.width,cvs.height);
    bg.draw();
    pipes.draw();
    fg.draw();
    bird.draw();
    getReady.draw();
    gameOver.draw();
    score.draw();
    Trex.draw();
}


function animate(){
    update();
    draw();
    frames ++;
    requestAnimationFrame(animate)
}

animate();