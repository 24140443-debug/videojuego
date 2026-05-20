// ═══════════════════════════════════════════════════════════
// VOCALOID: RESISTENCIA — IMÁGENES DE ENEMIGOS + FÍSICAS CORREGIDAS
// ═══════════════════════════════════════════════════════════

const CONFIG = {
    width: 1024, height: 600,
    physics: { gravity: 1.2 },
    materials: {
        madera: { color: 0x8b4513, hp: 50, friction: 0.5, density: 0.05, label: 'madera', pts: 50 },
        hierro: { color: 0x71797e, hp: 200, friction: 0.2, density: 0.5, label: 'hierro', pts: 50 },
        hielo: { color: 0xa5f2f3, hp: 20, friction: 0.01, density: 0.02, label: 'hielo', pts: 50 }
    }
};

// ──────────────────────────────────────────────────────────
// 1. ESTADO DEL JUEGO
// ──────────────────────────────────────────────────────────
const GameState = {
    nivelMaximoAlcanzado: 1,
    monedas: 0,
    tirosComprados: 0,
    fuerzaOndaM: 1.0, 
    personajeActivo: 'Gumi',

    personajes: {
        'Gumi':    { id: 1, color: 0x00ff00, radio: 22, unlockLv: 1,  hab: 'taladro' },
        'Kaito':   { id: 2, color: 0x0000ff, radio: 22, unlockLv: 5,  hab: 'congelar' },
        'Luka':    { id: 3, color: 0xff66cc, radio: 24, unlockLv: 15, hab: 'tiburon' },
        'Defoko':  { id: 4, color: 0x9900cc, radio: 22, unlockLv: 35, hab: 'bomba' },
        'Rin/Len': { id: 5, color: 0xffff00, radio: 20, unlockLv: 50, hab: 'triple' }
    },

    personajeDesbloqueado: function(nombre) {
        return this.nivelMaximoAlcanzado >= this.personajes[nombre].unlockLv;
    },
    getTirosTotales: function() {
        return 5 + this.tirosComprados;
    }
};

// ──────────────────────────────────────────────────────────
// 2. ESCENA: PRELOAD
// ──────────────────────────────────────────────────────────
class ScenePreload extends Phaser.Scene {
    constructor() { super('ScenePreload'); }
    preload() {
        for (let i = 1; i <= 7; i++) {
            this.load.audio(`musica_${i}`, `assets/audio/musica_${i}.mp3`);
        }
        this.load.audio('musica_win', 'assets/audio/musica_win.mp3');
        this.load.audio('musica_lose', 'assets/audio/musica_lose.mp3');

        // 🟢 NUEVO: CARGAR IMÁGENES DE LOS ENEMIGOS 🟢
        // Asegúrate de tener estas imágenes en tu carpeta
        this.load.image('enemigo1', 'assets/enemigo1.png');
        this.load.image('enemigo2', 'assets/enemigo2.png');
        
        // (Si no tienes las imágenes listas, Phaser pondrá un cuadro verde con una X por defecto temporalmente)
    }
    create() {
        this.scene.start('SceneMapa');
    }
}

// ──────────────────────────────────────────────────────────
// 3. ESCENA: MAPA DE NIVELES
// ──────────────────────────────────────────────────────────
class SceneMapa extends Phaser.Scene {
    constructor() { super('SceneMapa'); }
    create() {
        this.add.text(512, 30, 'MAPA DE SEKAI', { fontSize: '32px', fill: '#0ff' }).setOrigin(0.5);
        this.add.text(20, 20, `Monedas: ${GameState.monedas}`, { fontSize: '20px', fill: '#ff0' });
        this.add.text(20, 50, `Tiros Máximos: ${GameState.getTirosTotales()}`, { fontSize: '16px', fill: '#fff' });

        const baseTienda = this.add.rectangle(900, 300, 100, 100, 0x44aa44).setInteractive();
        this.add.text(900, 300, 'TIENDA\n(Base)', { fontSize: '18px', fill: '#000', align: 'center' }).setOrigin(0.5);
        baseTienda.on('pointerdown', () => this.scene.start('SceneTienda'));

        let pagina = 0;
        const dibujarNiveles = () => {
            if (this.grupoNiveles) this.grupoNiveles.destroy(true);
            this.grupoNiveles = this.add.group();

            for (let i = 0; i < 14; i++) {
                let nivelNum = (pagina * 14) + i + 1;
                if (nivelNum > 70) break;

                let x = 150 + ((i % 7) * 90);
                let y = 150 + (Math.floor(i / 7) * 100);
                let bloqueado = nivelNum > GameState.nivelMaximoAlcanzado;
                let color = bloqueado ? 0x555555 : (nivelNum % 10 === 0 ? 0xff0000 : 0x00ffff);

                let btn = this.add.circle(x, y, 30, color).setInteractive();
                let txt = this.add.text(x, y, nivelNum, { color: '#000', fontSize: '20px', fontStyle: 'bold' }).setOrigin(0.5);
                this.grupoNiveles.addMultiple([btn, txt]);

                if (!bloqueado) {
                    btn.on('pointerdown', () => {
                        this.registry.set('nivelSeleccionado', nivelNum);
                        this.scene.start('SceneJuego');
                    });
                }
            }
        };

        dibujarNiveles();

        this.add.text(350, 500, '<< ANTERIOR', { fill: '#fff' }).setInteractive().on('pointerdown', () => { if(pagina > 0) { pagina--; dibujarNiveles(); }});
        this.add.text(550, 500, 'SIGUIENTE >>', { fill: '#fff' }).setInteractive().on('pointerdown', () => { if(pagina < 4) { pagina++; dibujarNiveles(); }});
    }
}

// ──────────────────────────────────────────────────────────
// 4. ESCENA: TIENDA
// ──────────────────────────────────────────────────────────
class SceneTienda extends Phaser.Scene {
    constructor() { super('SceneTienda'); }
    create() {
        this.add.text(512, 50, 'TIENDA DE MEJORAS', { fontSize: '40px', fill: '#0ff' }).setOrigin(0.5);
        this.add.text(512, 100, `Monedas Actuales: ${GameState.monedas}`, { fontSize: '24px', fill: '#ff0' }).setOrigin(0.5);

        let btnTiro = this.add.rectangle(512, 220, 400, 60, 0x555555).setInteractive();
        this.add.text(512, 220, `+1 Tiro Máximo (Cuesta 50) | Tienes: ${GameState.getTirosTotales()}/15`, { fontSize: '18px' }).setOrigin(0.5);
        btnTiro.on('pointerdown', () => {
            if (GameState.monedas >= 50 && GameState.tirosComprados < 10) {
                GameState.monedas -= 50; GameState.tirosComprados++; this.scene.restart();
            }
        });

        const velMax = 3.0;
        let btnFuerza = this.add.rectangle(512, 320, 400, 60, 0x555555).setInteractive();
        
        let textoFuerza = GameState.fuerzaOndaM >= velMax ? 
            `[MÁXIMO ALCANZADO] Nivel: ${GameState.fuerzaOndaM.toFixed(1)}` : 
            `+ Velocidad Disparo (Cuesta 50) | Nivel: ${GameState.fuerzaOndaM.toFixed(1)}/${velMax.toFixed(1)}`;
            
        this.add.text(512, 320, textoFuerza, { fontSize: '18px' }).setOrigin(0.5);
        
        btnFuerza.on('pointerdown', () => {
            if (GameState.monedas >= 50 && GameState.fuerzaOndaM < velMax) {
                GameState.monedas -= 50; GameState.fuerzaOndaM += 0.2; this.scene.restart();
            }
        });

        this.add.text(512, 500, '[ VOLVER AL MAPA ]', { fill: '#f00', fontSize: '24px' }).setOrigin(0.5).setInteractive()
            .on('pointerdown', () => this.scene.start('SceneMapa'));
    }
}

// ──────────────────────────────────────────────────────────
// 5. ESCENA: MENÚ DE PAUSA
// ──────────────────────────────────────────────────────────
class ScenePausa extends Phaser.Scene {
    constructor() { super('ScenePausa'); }
    create() {
        this.add.rectangle(512, 300, 1024, 600, 0x000000, 0.8).setOrigin(0.5);
        this.add.text(512, 150, 'JUEGO PAUSADO', { fontSize: '48px', fill: '#fff', fontStyle: 'bold' }).setOrigin(0.5);

        let btnReanudar = this.add.text(512, 300, '▶ REANUDAR', { fontSize: '32px', fill: '#0f0' }).setInteractive().setOrigin(0.5);
        btnReanudar.on('pointerdown', () => {
            this.scene.resume('SceneJuego');
            this.scene.stop();
        });

        let btnSalir = this.add.text(512, 400, '✖ SALIR AL MAPA', { fontSize: '32px', fill: '#f00' }).setInteractive().setOrigin(0.5);
        btnSalir.on('pointerdown', () => {
            this.scene.stop('SceneJuego');
            this.scene.start('SceneMapa');
        });
    }
}

// ──────────────────────────────────────────────────────────
// 6. ESCENA: JUEGO
// ──────────────────────────────────────────────────────────
class SceneJuego extends Phaser.Scene {
    constructor() { super('SceneJuego'); }

    create() {
        this.nivel = this.registry.get('nivelSeleccionado') || 1;
        this.esJefe = (this.nivel % 10 === 0);
        this.puntuacion = 0;
        this.tirosRestantes = GameState.getTirosTotales();

        const decada = Math.floor((this.nivel - 1) / 10) + 1;
        if (this.registry.get('musicaActual') !== `musica_${decada}`) {
            this.sound.stopAll();
            this.registry.set('musicaActual', `musica_${decada}`);
            if (this.cache.audio.exists(`musica_${decada}`)) this.sound.play(`musica_${decada}`, { loop: true, volume: 0.4 });
        }

        this.matter.world.setBounds(0, 0, 2048, 1200); // Límite más abajo para que caigan
        this.cameras.main.setBounds(0, 0, 2048, 600);

        this.enemigos = [];
        this.objetosNivel = [];
        this.baseAliada = null;
        this.baseEnemiga = null;

        this._generarNivel();
        this._configurarColisiones();
        this._crearHUD();
        this._spawnPersonaje();
        this._configurarControles();
    }

    _generarNivel() {
        let cantBloques = 5 + Math.floor(this.nivel / 2);
        let cantEnemigos = 2 + Math.floor(this.nivel / 4);

        if (this.esJefe) {
            let jefeNombre = (this.nivel === 10 || this.nivel === 40) ? 'Teto' : (this.nivel === 20 || this.nivel === 50) ? 'Miku' : 'Neru';
            let spriteBaseAl = this.add.rectangle(150, 480, 80, 200, 0x00ff00);
            this.baseAliada = this.matter.add.gameObject(spriteBaseAl, { isStatic: true });
            this.baseAliada.hp = 500;
            this.baseAliada.esBaseAliada = true;
            this.add.text(150, 360, 'TU BASE', { fontSize: '16px' }).setOrigin(0.5);

            let spriteBaseEn = this.add.rectangle(1800, 480, 80, 200, 0xff0000);
            this.baseEnemiga = this.matter.add.gameObject(spriteBaseEn, { isStatic: true });
            this.baseEnemiga.hp = 1000 + (this.nivel * 10);
            this.baseEnemiga.esBaseEnemiga = true;
            this.add.text(1800, 360, `BASE DE ${jefeNombre}`, { fontSize: '16px' }).setOrigin(0.5);

            this.time.addEvent({
                delay: 3000, loop: true,
                callback: () => {
                    if(this.nivelTerminado) return;
                    let balaBoss = this.add.circle(1700, 450, 15, 0xff00ff);
                    let body = this.matter.add.gameObject(balaBoss, { shape: 'circle', density: 0.1 });
                    body.setVelocity(-15, -5);
                }
            });
        } else {
            const plataformas = [{ x: 1300, y: 450, w: 1200, h: 30 }];

            plataformas.forEach(p => {
                let pSprite = this.add.rectangle(p.x, p.y, p.w, p.h, 0x666666);
                this.matter.add.gameObject(pSprite, { isStatic: true, label: 'suelo', friction: 0.8 });
            });

            for (let i = 0; i < cantBloques; i++) {
                let mats = Object.keys(CONFIG.materials);
                let mat = CONFIG.materials[mats[Phaser.Math.Between(0, mats.length - 1)]];

                let plat = plataformas[0];
                let bx = plat.x - (plat.w/2) + 100 + Math.random() * (plat.w - 200); 
                let by = plat.y - (plat.h / 2) - 40; 

                let bSprite = this.add.rectangle(bx, by, 40, 80, mat.color);
                let bBody = this.matter.add.gameObject(bSprite, { friction: mat.friction, density: mat.density, label: mat.label });
                bBody.hp = mat.hp;
                bBody.pts = mat.pts;
                this.objetosNivel.push(bBody);
            }

            for(let j=0; j<cantEnemigos; j++) {
                let plat = plataformas[0];
                let ex = plat.x - (plat.w/2) + 100 + Math.random() * (plat.w - 200);
                let ey = plat.y - (plat.h / 2) - 30; // Un poco más alto para no chocar al nacer

                // 🟢 NUEVO: ELEGIR IMAGEN DE ENEMIGO 1 o 2 🟢
                let tipo = Phaser.Math.Between(1, 2);
                let eSprite = this.add.image(ex, ey, 'enemigo' + tipo);
                
                // Forzamos el tamaño para que coincida con las físicas (40x40 px)
                eSprite.setDisplaySize(40, 40); 

                let eBody = this.matter.add.gameObject(eSprite, { shape: 'circle', density: 0.05, label: 'enemigo' });
                eBody.hp = 50;
                eBody.pts = 100;
                this.enemigos.push(eBody);
            }
        }
    }

    _spawnPersonaje() {
        if (this.tirosRestantes <= 0) {
            this._finNivel(false);
            return;
        }

        if (this.jugador) {
            this.jugador.destroy();
        }

        const charData = GameState.personajes[GameState.personajeActivo];

        this.jugador = this.add.circle(200, 450, charData.radio, charData.color);
        this.matter.add.gameObject(this.jugador, { shape: 'circle', density: 0.1, label: 'jugador' });
        
        this.jugador.setIgnoreGravity(true);
        this.jugador.setVelocity(0, 0); 

        this.jugador.isShark = false;
        this.lanzado = false;
        this.poderUsado = false;
        this.arrastrando = false;

        this.jugador.setInteractive();
        this.jugador.on('pointerdown', () => {
            if (!this.lanzado) {
                this.arrastrando = true;
            }
        });

        this.cameras.main.startFollow(this.jugador);
    }

    _configurarControles() {
        this.input.keyboard.on('keydown', (event) => {
            const teclaStr = event.key.toLowerCase();

            if (teclaStr === 'm') { GameState.monedas += 1000; this._actualizarHUD(); }
            if (teclaStr === 'n') { this._finNivel(true); }
            if (teclaStr === 'u') { GameState.nivelMaximoAlcanzado = 70; this._actualizarHUD(); }

            if (!this.lanzado) {
                const teclaNum = parseInt(event.key);
                if (teclaNum >= 1 && teclaNum <= 5) {
                    let charEncontrado = Object.keys(GameState.personajes).find(k => GameState.personajes[k].id === teclaNum);
                    if (charEncontrado && GameState.personajeDesbloqueado(charEncontrado)) {
                        GameState.personajeActivo = charEncontrado;
                        this._spawnPersonaje(); 
                        this._actualizarHUD();
                    }
                }
            }
        });

        this.input.on('pointerdown', (pointer) => {
            if (this.lanzado && !this.poderUsado) {
                this._activarHabilidad();
            }
        });

        this.input.on('pointermove', (pointer) => {
            if (!this.arrastrando) return;
            let dist = Phaser.Math.Distance.Between(200, 450, pointer.worldX, pointer.worldY);
            let angle = Phaser.Math.Angle.Between(200, 450, pointer.worldX, pointer.worldY);
            if (dist > 100) dist = 100; 

            this.jugador.x = 200 + Math.cos(angle) * dist;
            this.jugador.y = 450 + Math.sin(angle) * dist;
        });

        this.input.on('pointerup', () => {
            if (!this.arrastrando) return;
            this.arrastrando = false; 

            const dx = 200 - this.jugador.x;
            const dy = 450 - this.jugador.y;
            const fuerzaBase = 0.15 * GameState.fuerzaOndaM;

            this.jugador.setIgnoreGravity(false);
            this.jugador.setVelocity(dx * fuerzaBase, dy * fuerzaBase);

            this.lanzado = true;
            this.tirosRestantes--;
            this._actualizarHUD();

            this.time.delayedCall(6000, () => {
                if(!this.nivelTerminado && this.tirosRestantes > 0) this._spawnPersonaje();
            });
        });
    }

    _activarHabilidad() {
        this.poderUsado = true;
        const charData = GameState.personajes[GameState.personajeActivo];

        switch(charData.hab) {
            case 'taladro': this.jugador.setVelocity(this.jugador.body.velocity.x * 2.5, this.jugador.body.velocity.y); this.jugador.setDensity(1.0); break;
            case 'congelar': this.jugador.setVelocity(0, 20); break;
            case 'tiburon': this.jugador.isShark = true; break;
            case 'bomba': 
                this.cameras.main.shake(200, 0.02);
                this.jugador.destroy();
                this.time.delayedCall(1000, () => this._spawnPersonaje());
                break;
            case 'triple': this.jugador.setVelocity(this.jugador.body.velocity.x, -15); break;
        }
    }

    // 🟢 NUEVO: SISTEMA DE DESTRUCCIÓN MASIVO Y FIABLE 🟢
    _configurarColisiones() {
        this.matter.world.on('collisionstart', (event) => {
            event.pairs.forEach((pair) => {
                let a = pair.bodyA;
                let b = pair.bodyB;

                // Utilizamos la velocidad (speed) interna de Matter.js
                let speedA = a.speed || 0;
                let speedB = b.speed || 0;
                let fuerzaImpacto = speedA + speedB;

                const procesarDano = (objDestino, objImpacto) => {
                    if (!objDestino || !objDestino.gameObject || this.nivelTerminado) return;
                    if (objDestino.label === 'suelo' || objDestino.label === 'jugador') return; 

                    let dano = 0;

                    // Si el jugador choca contra algo: DESTRUCCIÓN INMEDIATA DE BLOQUES/ENEMIGOS
                    if (objImpacto.label === 'jugador') {
                        dano = 500; 
                        if (objImpacto.gameObject && objImpacto.gameObject.isShark) dano = 9999;
                    } 
                    // Si algo choca contra otra cosa por gravedad o cadena: Evaluamos la velocidad
                    else if (fuerzaImpacto > 1.5) {
                        dano = fuerzaImpacto * 20; 
                    }

                    if (dano > 0 && typeof objDestino.hp !== 'undefined') {
                        objDestino.hp -= dano;

                        if (objDestino.esBaseEnemiga) {
                            if (objDestino.hp <= 0) this._finNivel(true);
                            this._actualizarHUD();
                        } else if (objDestino.esBaseAliada) {
                            if (objDestino.hp <= 0) this._finNivel(false);
                            this._actualizarHUD();
                        } else if (objDestino.hp <= 0 && !objDestino.destruido) {
                            // Marcar como destruido y sumar puntos
                            objDestino.destruido = true;
                            this.puntuacion += objDestino.pts || 0;
                            
                            // Animación de destrucción para que desaparezca
                            this.tweens.add({
                                targets: objDestino.gameObject,
                                scale: 0,
                                duration: 100,
                                onComplete: () => {
                                    if (objDestino.gameObject) objDestino.gameObject.destroy();
                                }
                            });
                        }
                    }
                };

                procesarDano(a, b);
                procesarDano(b, a);
            });
        });
    }

    update() {
        // 🟢 NUEVO: DESTRUIR ENEMIGOS O BLOQUES QUE CAIGAN AL VACÍO 🟢
        this.enemigos.forEach(e => {
            if (!e.destruido && e.gameObject && e.gameObject.y > 650) {
                e.destruido = true; e.hp = 0; e.gameObject.destroy();
            }
        });
        this.objetosNivel.forEach(o => {
            if (!o.destruido && o.gameObject && o.gameObject.y > 650) {
                o.destruido = true; o.hp = 0; o.gameObject.destroy();
            }
        });

        if (!this.esJefe && !this.nivelTerminado) {
            let vivos = this.enemigos.filter(e => !e.destruido).length;
            if (vivos === 0) this._finNivel(true);
            else if (this.tirosRestantes <= 0 && this.lanzado && this.jugador && this.jugador.body) {
                if (Math.abs(this.jugador.body.velocity.x) < 0.1 && Math.abs(this.jugador.body.velocity.y) < 0.1) {
                    this.time.delayedCall(2000, () => {
                        let vivos2 = this.enemigos.filter(e => !e.destruido).length;
                        if(vivos2 > 0) this._finNivel(false);
                    });
                }
            }
        }
    }

    _crearHUD() {
        this.txtHud = this.add.text(20, 20, '', { fontSize: '18px', fill: '#fff', backgroundColor: '#000', padding: 5 }).setScrollFactor(0).setDepth(50);

        let charsDisponibles = "Teclas 1-5 cambiar | M: +Monedas | N: Saltar Nivel | U: Desbloquear Todo\nDisponibles: ";
        Object.keys(GameState.personajes).forEach(k => {
            if (GameState.personajeDesbloqueado(k)) charsDisponibles += `[${GameState.personajes[k].id}]${k} `;
        });

        this.txtAyuda = this.add.text(20, 540, charsDisponibles, { fontSize: '16px', fill: '#0ff' }).setScrollFactor(0).setDepth(50);
        
        let btnPausa = this.add.text(850, 20, '❚❚ PAUSA', { 
            fontSize: '22px', fill: '#ffffff', backgroundColor: '#aa0000', padding: { x: 10, y: 5 }, fontStyle: 'bold' 
        }).setInteractive().setScrollFactor(0).setDepth(50);

        btnPausa.on('pointerdown', () => {
            this.scene.pause(); 
            this.scene.launch('ScenePausa');
        });

        if (this.nivel === 1) {
            this.add.text(512, 100, 'TUTORIAL - NIVEL 1', { fontSize: '32px', fill: '#0f0', fontStyle: 'bold' }).setOrigin(0.5).setScrollFactor(0).setDepth(40);
            this.add.text(512, 140, '1. Haz clic directo sobre tu personaje (círculo verde).', { fontSize: '20px', fill: '#fff' }).setOrigin(0.5).setScrollFactor(0).setDepth(40);
            this.add.text(512, 170, '2. Arrastra el ratón hacia atrás para apuntar y suéltalo para disparar.', { fontSize: '20px', fill: '#fff' }).setOrigin(0.5).setScrollFactor(0).setDepth(40);
            this.add.text(512, 200, '3. ¡Derriba y destruye a los enemigos!', { fontSize: '20px', fill: '#ff0' }).setOrigin(0.5).setScrollFactor(0).setDepth(40);
            this.add.text(512, 230, '4. Da un clic en la pantalla mientras vuelas para activar tu poder especial.', { fontSize: '20px', fill: '#0ff' }).setOrigin(0.5).setScrollFactor(0).setDepth(40);
        }

        this._actualizarHUD();
    }

    _actualizarHUD() {
        let lineas = [
            `NIVEL ${this.nivel} ${this.esJefe ? '(JEFE)' : ''}`,
            `Puntos: ${this.puntuacion} | Monedas Totales: ${GameState.monedas}`,
            `Tiros: ${this.tirosRestantes}`,
            `Personaje: ${GameState.personajeActivo}`
        ];

        if (this.esJefe && this.baseAliada && this.baseEnemiga) {
            lineas.push(`HP Tu Base: ${Math.max(0, Math.floor(this.baseAliada.hp))}`);
            lineas.push(`HP Base Jefe: ${Math.max(0, Math.floor(this.baseEnemiga.hp))}`);
        }

        this.txtHud.setText(lineas);
    }

    _finNivel(victoria) {
        if (this.nivelTerminado) return;
        this.nivelTerminado = true;
        this.sound.stopAll();

        const bg = this.add.rectangle(1024, 300, 2048, 600, 0x000000, 0.8).setScrollFactor(0).setDepth(100);

        let monedasGanadas = Math.floor(this.puntuacion / 1000);

        if (victoria) {
            if (this.cache.audio.exists('musica_win')) this.sound.play('musica_win');
            this.add.text(512, 200, 'MISSION PASSED!', { fontSize: '64px', fill: '#0f0' }).setOrigin(0.5).setScrollFactor(0).setDepth(101);
            this.add.text(512, 300, `Puntuación: ${this.puntuacion}\nMonedas ganadas: ${monedasGanadas}`, { fontSize: '24px', fill: '#ff0', align: 'center' }).setOrigin(0.5).setScrollFactor(0).setDepth(101);

            GameState.monedas += monedasGanadas;
            if (this.nivel === GameState.nivelMaximoAlcanzado && this.nivel < 70) {
                GameState.nivelMaximoAlcanzado++;
            }
        } else {
            if (this.cache.audio.exists('musica_lose')) this.sound.play('musica_lose');
            this.add.text(512, 200, 'GAME OVER', { fontSize: '64px', fill: '#f00' }).setOrigin(0.5).setScrollFactor(0).setDepth(101);
        }

        this.add.text(512, 450, '[ CLIC PARA VOLVER AL MAPA ]', { fill: '#fff', fontSize: '20px' }).setOrigin(0.5).setScrollFactor(0).setDepth(101);

        this.time.delayedCall(1000, () => {
            this.input.once('pointerdown', () => {
                this.sound.stopAll();
                this.scene.start('SceneMapa');
            });
        });
    }
}

// ──────────────────────────────────────────────────────────
// 7. INICIAR MOTOR 
// ──────────────────────────────────────────────────────────
new Phaser.Game({
    type: Phaser.AUTO,
    width: 1024, height: 600,
    scene: [ScenePreload, SceneMapa, SceneTienda, SceneJuego, ScenePausa],
    physics: { default: 'matter', matter: { gravity: { y: CONFIG.physics.gravity } } }
});