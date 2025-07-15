window.addEventListener("load", () => {
  const canvas = document.getElementById("canvas1");
  const ctx = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  class Particle {
    constructor(effect, x , y, color) {
      this.effect = effect;
      // Start particles from bottom center with slight random spread
      this.x = this.effect.canvasWidth / 2 + (Math.random() - 0.5) * 50;
      this.y = this.effect.canvasHeight + Math.random() * 50;
      this.color = color;
      this.originX = x;
      this.originY = y;
      this.size = this.effect.gap ;
      this.dx = 0;
      this.dy = 0;
      this.vx = 0;
      this.vy = 0;
      this.force = 0;
      this.angle = 0;
      this.distance = 0;
      this.friction = Math.random() * 0.1 + 0.85;
      this.ease = Math.random() * 0.1 + 0.05;
    }
    draw() {
      this.effect.context.fillStyle = this.color;
      this.effect.context.fillRect(this.x, this.y, this.size, this.size);
    }
    update() {
      this.dx = this.effect.mouse.x - this.x;
      this.dy = this.effect.mouse.y - this.y;
      this.distance = this.dx * this.dx + this.dy * this.dy;
      this.force = -this.effect.mouse.radius / this.distance;

      if(this.distance < this.effect.mouse.radius){
        this.angle = Math.atan2(this.dy, this.dx);
        // Increased force multiplier and minimum force to clear particles
        let forceMultiplier = 2.5;
        let minForce = 0.5;
        this.vx += (this.force * forceMultiplier - minForce) * Math.cos(this.angle);
        this.vy += (this.force * forceMultiplier - minForce) * Math.sin(this.angle);
      }

      this.x += (this.vx *= this.friction) + (this.originX - this.x) * this.ease;
      this.y += (this.vy *= this.friction) + (this.originY - this.y) * this.ease;
    }
  }

  class Effect {
    constructor(context, canvasWidth, canvasHeight) {
      this.context = context;
      this.canvasWidth = canvasWidth;
      this.canvasHeight = canvasHeight;
      this.textX = canvasWidth / 2;
      this.textY = canvasHeight / 2;
      this.fontSize = 120;
      this.lineHeight = this.fontSize * 0.8;
      this.midTextWidth = this.canvasWidth * 0.8;

      this.particles = [];
      this.gap = 2;
      this.mouse = {
        radius : 2000,
        x:0,
        y:0
      }

      window.addEventListener("mousemove", (e) => {
        this.mouse.x = e.x;
        this.mouse.y = e.y;
      })
    }
    wrapText(text) {
      // Neon blue color
      this.context.fillStyle = "#00FFFF";
      this.context.textAlign = "center";
      this.context.textBaseline = "middle";
      this.context.font = this.fontSize + "px Arial";

      let lineArray = [];
       let words = text.split(" ");
       let lineCounter = 0;
       let line = "";
       for(let i = 0; i < words.length; i++) {
         let testLine = line + words[i] + " ";
          if(this.context.measureText(testLine).width > this.midTextWidth){
            line = words[i] + " ";
            lineCounter++;
          }else{
            line = testLine;
          }
          lineArray[lineCounter] = line;
       }
       let textHeight = this.lineHeight * lineCounter;
       this.textY = this.canvasHeight / 2 - textHeight / 2 ;
       lineArray.forEach((el, index) => {
      this.context.fillText(el, this.textX, this.textY + (index * this.lineHeight));
       })
       this.convertTextToParticles()
    }
    convertTextToParticles(text) {
      this.particles = [];
      const pixels = this.context.getImageData(0,0, this.canvasWidth, this.canvasHeight).data;
      this.context.clearRect(0, 0, this.canvasWidth, this.canvasHeight);
      for(let y = 0; y < this.canvasHeight; y+= this.gap) {
        for(let x = 0; x < this.canvasWidth; x+= this.gap) {
          const index = (y * this.canvasWidth + x) * 4;
          const alpha = pixels[index + 3];
          if(alpha > 0){
            const red = pixels[index];
            const green = pixels[index + 1];
            const blue = pixels[index + 2];
            const color = 'rgb(' + red + ',' + green + ',' + blue + ')';
            this.particles.push(new Particle(this, x, y, color));
          }
        }
      }
    }
    render() {
      this.particles.forEach(particle => {
        particle.update();
        particle.draw();
      });
    }
  }

  const effect = new Effect(ctx, canvas.width, canvas.height);
  effect.wrapText("HELLO THERE WELCOME");
  effect.render();
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    effect.render();
    requestAnimationFrame(animate);
  }
  animate()

  });
