// Universal AR Organ Viewer
class AROrganViewer {
    constructor() {
        this.currentOrgan = null;
        this.currentZoom = 1.0;
        this.minZoom = 0.5;
        this.maxZoom = 3.0;
        this.zoomStep = 0.2;
        this.organGroup = null;
        this.renderer = null;
        this.scene = null;
        this.camera = null;
        this.controller = null;
        this.organModel = null;
        this.isSliceMode = false;
        this.slicedModel = null;
        this.animationId = null;
        
        // Organ configurations
        this.organConfigs = {
            heart: {
                modelPath: '../models/heart3D/scene.gltf',
                slicedModelPath: '../models/heart_sliced/scene.glb',
                color: '#ff6b6b',
                title: '❤️ AR Heart Explorer',
                fact: '💝 Your heart beats about 100,000 times every day!',
                instructions: 'Point your camera at the AR marker to see a 3D heart! Watch it beat like a real heart! Use zoom to explore details.',
                scale: { x: 0.3, y: 0.3, z: 0.3 },
                animation: 'beat',
                emissive: { r: 0.2, g: 0.1, b: 0.1 },
                hasSlices: true
            },
            brain: {
                modelPath: '../models/brain/scene.gltf',
                color: '#845ec2',
                title: '🧠 AR Brain Explorer',
                fact: '🧠 Your brain has billions of neurons working together!',
                instructions: 'Point your camera at the AR marker to see a 3D brain! Watch neural activity sparkle!',
                scale: { x: 0.25, y: 0.25, z: 0.25 },
                animation: 'pulse',
                emissive: { r: 0.1, g: 0.1, b: 0.2 },
                hasSlices: false
            },
            lungs: {
                modelPath: '../models/lungs3D/scene.gltf',
                color: '#4ecdc4',
                title: '🫁 AR Lungs Explorer',
                fact: '🫁 Your lungs can hold up to 6 liters of air!',
                instructions: 'Point your camera at the AR marker to see 3D lungs! Watch them breathe!',
                scale: { x: 0.2, y: 0.2, z: 0.2 },
                animation: 'breathe',
                emissive: { r: 0.1, g: 0.2, b: 0.2 },
                hasSlices: false
            },
            liver: {
                modelPath: '../models/liver3D/scene.gltf',
                color: '#ff9f43',
                title: '🫀 AR Liver Explorer',
                fact: '🫀 Your liver can regenerate itself if damaged!',
                instructions: 'Point your camera at the AR marker to see a 3D liver! Watch it filter toxins!',
                scale: { x: 0.3, y: 0.3, z: 0.3 },
                animation: 'filter',
                emissive: { r: 0.2, g: 0.15, b: 0.1 },
                hasSlices: false
            },
            kidney: {
                modelPath: '../models/kidney3D/scene.gltf',
                color: '#26de81',
                title: '🫘 AR Kidney Explorer',
                fact: '🫘 Your kidneys filter 50 gallons of blood daily!',
                instructions: 'Point your camera at the AR marker to see 3D kidneys! Watch them filter blood!',
                scale: { x: 0.25, y: 0.25, z: 0.25 },
                animation: 'filter',
                emissive: { r: 0.1, g: 0.2, b: 0.1 },
                hasSlices: false
            },
            stomach: {
                modelPath: '../models/stomach3D/scene.gltf',
                color: '#feca57',
                title: '🍽️ AR Stomach Explorer',
                fact: '🍽️ Your stomach can stretch to hold up to 4 liters of food!',
                instructions: 'Point your camera at the AR marker to see a 3D stomach! Watch it digest food!',
                scale: { x: 0.25, y: 0.25, z: 0.25 },
                animation: 'churn',
                emissive: { r: 0.2, g: 0.2, b: 0.1 },
                hasSlices: false
            }
        };
    }

    init(organType) {
        console.log(`Initializing AR viewer with organ: ${organType}`);
        this.currentOrgan = organType;
        this.setupRenderer();
        this.setupScene();
        this.setupUI();
        this.setupEventListeners();
        this.loadOrgan(); // This will start animation when model loads
    }

    setupRenderer() {
        this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        this.renderer.setClearColor(new THREE.Color('lightgrey'), 0);
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.domElement.style.position = 'absolute';
        this.renderer.domElement.style.top = '0px';
        this.renderer.domElement.style.left = '0px';
        document.body.appendChild(this.renderer.domElement);
    }

    setupScene() {
        this.scene = new THREE.Scene();
        this.camera = new THREE.Camera();
        this.scene.add(this.camera);

        this.organGroup = new THREE.Group();
        this.scene.add(this.organGroup);
        this.organGroup.userData.zoomScale = this.currentZoom;

        // Setup lighting
        const ambientLight = new THREE.AmbientLight(0x404040, 0.8);
        this.scene.add(ambientLight);
        
        const directionalLight = new THREE.DirectionalLight(0xffffff, 1.0);
        directionalLight.position.set(1, 1, 1);
        this.scene.add(directionalLight);
        
        const hemisphereLight = new THREE.HemisphereLight(0xffffff, 0x444444, 0.6);
        this.scene.add(hemisphereLight);
    }

    setupUI() {
        const config = this.organConfigs[this.currentOrgan];
        
        // Update title and instructions
        document.querySelector('.ar-title').textContent = config.title;
        document.querySelector('.ar-instructions').innerHTML = config.instructions;
        document.querySelector('.organ-fact').textContent = config.fact;
        
        // Update colors
        document.documentElement.style.setProperty('--organ-color', config.color);
    }

    loadOrgan() {
        const config = this.organConfigs[this.currentOrgan];
        const loader = new THREE.GLTFLoader();
        
        console.log(`Loading organ: ${this.currentOrgan} from ${config.modelPath}`);
        
        // Load main organ model
        loader.load(config.modelPath, (gltf) => {
            console.log(`Successfully loaded ${this.currentOrgan} model`);
            
            this.organModel = gltf.scene;
            this.organModel.scale.set(config.scale.x, config.scale.y, config.scale.z);
            this.organModel.position.y = 0.5;
            
            // Apply organ-specific material enhancements
            this.enhanceOrganMaterials(config);
            
            this.organGroup.add(this.organModel);
            
            // Start animation after model is loaded
            this.startAnimation();
            
        }, (progress) => {
            console.log(`Loading ${this.currentOrgan}...`, (progress.loaded / progress.total * 100) + '%');
        }, (error) => {
            console.error(`Error loading ${this.currentOrgan}:`, error);
            console.error('Model path attempted:', config.modelPath);
        });

        // Load sliced model if available (only for heart)
        if (config.hasSlices && config.slicedModelPath) {
            loader.load(config.slicedModelPath, (gltf) => {
                console.log(`Successfully loaded ${this.currentOrgan} sliced model`);
                this.slicedModel = gltf.scene;
                this.slicedModel.scale.set(config.scale.x, config.scale.y, config.scale.z);
                this.slicedModel.position.y = 0.5;
                this.slicedModel.visible = false;
                this.organGroup.add(this.slicedModel);
            }, undefined, (error) => {
                console.error(`Error loading ${this.currentOrgan} sliced model:`, error);
            });
        }
    }

    enhanceOrganMaterials(config) {
        this.organModel.traverse((child) => {
            if (child.isMesh && child.material) {
                child.material.emissive = new THREE.Color(
                    config.emissive.r, 
                    config.emissive.g, 
                    config.emissive.b
                );
                child.material.emissiveIntensity = 0.3;
                
                if (child.material.color) {
                    child.material.color.multiplyScalar(1.5);
                }
            }
        });
    }

    startAnimation() {
        // Don't start animation if no model is loaded yet
        if (!this.organModel) {
            console.log('No organ model loaded yet, waiting...');
            return;
        }

        const config = this.organConfigs[this.currentOrgan];
        console.log(`Starting animation for ${this.currentOrgan}`);
        
        // Stop previous animation if exists
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        
        // Clean up previous controller
        if (this.controller) {
            // Dispose of previous controller if possible
            this.controller = null;
        }
        
        // Initialize THREEAR
        const source = new THREEAR.Source({ renderer: this.renderer, camera: this.camera });
        
        THREEAR.initialize({ source: source }).then((controller) => {
            console.log(`AR initialized for ${this.currentOrgan}`);
            this.controller = controller;
            
            const patternMarker = new THREEAR.PatternMarker({
                patternUrl: 'data/patt.hiro',
                markerObject: this.organGroup
            });
            
            controller.trackMarker(patternMarker);
            
            let time = 0;
            const animate = () => {
                this.animationId = requestAnimationFrame(animate);
                time += 0.016;
                
                if (this.organModel && this.organModel.visible) {
                    this.animateOrgan(config, time);
                }
                
                controller.update(source.domElement);
                this.renderer.render(this.scene, this.camera);
            };
            
            animate();
        }).catch((error) => {
            console.error('AR initialization failed:', error);
        });
    }

    animateOrgan(config, time) {
        const zoomScale = this.organGroup.userData.zoomScale || 1.0;
        
        switch (config.animation) {
            case 'beat':
                const beatScale = 1 + Math.sin(time * 3) * 0.1;
                this.organModel.scale.set(
                    config.scale.x * beatScale * zoomScale,
                    config.scale.y * beatScale * zoomScale,
                    config.scale.z * beatScale * zoomScale
                );
                this.organModel.rotation.y += 0.005;
                break;
                
            case 'pulse':
                const pulseScale = 1 + Math.sin(time * 2) * 0.05;
                this.organModel.scale.set(
                    config.scale.x * pulseScale * zoomScale,
                    config.scale.y * pulseScale * zoomScale,
                    config.scale.z * pulseScale * zoomScale
                );
                break;
                
            case 'breathe':
                const breatheScale = 1 + Math.sin(time * 1.5) * 0.08;
                this.organModel.scale.set(
                    config.scale.x * breatheScale * zoomScale,
                    config.scale.y * breatheScale * zoomScale,
                    config.scale.z * breatheScale * zoomScale
                );
                break;
                
            case 'filter':
                const filterScale = 1 + Math.sin(time * 2.5) * 0.06;
                this.organModel.scale.set(
                    config.scale.x * filterScale * zoomScale,
                    config.scale.y * filterScale * zoomScale,
                    config.scale.z * filterScale * zoomScale
                );
                this.organModel.rotation.x += 0.002;
                break;
                
            case 'churn':
                const churnScale = 1 + Math.sin(time * 1.5) * 0.1;
                this.organModel.scale.set(
                    config.scale.x * churnScale * zoomScale,
                    config.scale.y * churnScale * zoomScale,
                    config.scale.z * churnScale * zoomScale
                );
                this.organModel.rotation.y += 0.002;
                break;
        }
    }

    // Zoom functions
    zoomIn() {
        if (this.currentZoom < this.maxZoom) {
            this.currentZoom += this.zoomStep;
            this.updateZoom();
        }
    }
    
    zoomOut() {
        if (this.currentZoom > this.minZoom) {
            this.currentZoom -= this.zoomStep;
            this.updateZoom();
        }
    }
    
    updateZoom() {
        this.organGroup.userData.zoomScale = this.currentZoom;
        document.getElementById('zoomInfo').textContent = Math.round(this.currentZoom * 100) + '%';
        
        // Check for slice mode (only for heart)
        if (this.currentOrgan === 'heart' && this.slicedModel) {
            if (this.currentZoom >= 3.0 && !this.isSliceMode) {
                this.enterSliceMode();
            } else if (this.currentZoom < 3.0 && this.isSliceMode) {
                this.exitSliceMode();
            }
        }
    }

    enterSliceMode() {
        this.isSliceMode = true;
        if (this.organModel) this.organModel.visible = false;
        if (this.slicedModel) this.slicedModel.visible = true;
        
        document.querySelector('.ar-instructions').innerHTML = 
            '🔍 <strong>Slice View Active!</strong><br>Zoom out to return to whole heart.';
    }

    exitSliceMode() {
        this.isSliceMode = false;
        if (this.slicedModel) this.slicedModel.visible = false;
        if (this.organModel) this.organModel.visible = true;
        
        const config = this.organConfigs[this.currentOrgan];
        document.querySelector('.ar-instructions').innerHTML = config.instructions;
    }

    setupEventListeners() {
        // Window resize
        window.addEventListener('resize', () => {
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
        
        // Touch gestures for zoom
        let initialDistance = 0;
        let initialZoom = this.currentZoom;
        
        const getDistance = (touches) => {
            const dx = touches[0].clientX - touches[1].clientX;
            const dy = touches[0].clientY - touches[1].clientY;
            return Math.sqrt(dx * dx + dy * dy);
        };
        
        document.addEventListener('touchstart', (e) => {
            if (e.touches.length === 2) {
                e.preventDefault();
                initialDistance = getDistance(e.touches);
                initialZoom = this.currentZoom;
            }
        });
        
        document.addEventListener('touchmove', (e) => {
            if (e.touches.length === 2) {
                e.preventDefault();
                const currentDistance = getDistance(e.touches);
                const scaleFactor = currentDistance / initialDistance;
                let newZoom = initialZoom * scaleFactor;
                
                newZoom = Math.max(this.minZoom, Math.min(this.maxZoom, newZoom));
                this.currentZoom = newZoom;
                this.updateZoom();
            }
        });
        
        // Mouse wheel zoom
        document.addEventListener('wheel', (e) => {
            e.preventDefault();
            if (e.deltaY < 0) {
                this.zoomIn();
            } else {
                this.zoomOut();
            }
        });
    }

    // Navigation functions
    goBack() {
        window.location.href = '/#main-menu';
    }

    selectOrgan(organType) {
        console.log(`Switching to organ: ${organType}`);
        
        // Stop current animation
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        
        // Clear current organ models
        if (this.organGroup) {
            // Remove all children from the group
            while(this.organGroup.children.length > 0) {
                this.organGroup.remove(this.organGroup.children[0]);
            }
        }
        
        // Reset organ references
        this.organModel = null;
        this.slicedModel = null;
        
        // Update current organ
        this.currentOrgan = organType;
        this.currentZoom = 1.0;
        this.isSliceMode = false;
        
        // Update UI first
        this.setupUI();
        
        // Load the new organ model
        this.loadOrgan();
        
        // Update zoom display
        if (document.getElementById('zoomInfo')) {
            document.getElementById('zoomInfo').textContent = '100%';
        }
        this.organGroup.userData.zoomScale = this.currentZoom;
        
        // Update active button styling
        this.updateActiveOrganButton(organType);
    }
    
    updateActiveOrganButton(activeOrgan) {
        // Remove active class from all organ buttons
        document.querySelectorAll('.organ-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        // Add active class to current organ button
        const organButtons = {
            'heart': '❤️ Heart',
            'brain': '🧠 Brain', 
            'lungs': '🫁 Lungs',
            'liver': '🫀 Liver',
            'kidney': '🫘 Kidney',
            'stomach': '🍽️ Stomach'
        };
        
        document.querySelectorAll('.organ-btn').forEach(btn => {
            if (btn.textContent === organButtons[activeOrgan]) {
                btn.classList.add('active');
            }
        });
    }
}

// Global functions for UI
let arViewer;

function initARViewer() {
    // Always start with heart organ
    const organType = 'heart';
    
    arViewer = new AROrganViewer();
    arViewer.init(organType);
    
    // Set initial active button
    if (arViewer.updateActiveOrganButton) {
        arViewer.updateActiveOrganButton(organType);
    }
}

function zoomIn() {
    if (arViewer) arViewer.zoomIn();
}

function zoomOut() {
    if (arViewer) arViewer.zoomOut();
}

function goBack() {
    if (arViewer) arViewer.goBack();
}

function selectOrgan(organType) {
    if (arViewer) arViewer.selectOrgan(organType);
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', initARViewer);
