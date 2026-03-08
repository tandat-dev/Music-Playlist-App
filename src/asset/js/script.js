const songs = [
  {
    name: "Cuộc gọi lúc nữa đêm",
    singer: "Amee",
    path: "./asset/music/CuocGoiLucNuaDem-Amee.mp3",
    Image: "./asset/img/amee.png",
  },
  {
    name: "2AM",
    singer: "Test",
    path: "./asset/music/2am.mp3",
    Image: "./asset/img/justatee.png",
  },
  {
    name: "Hai triệu năm",
    singer: "Đen Vâu",
    path: "./asset/music/HaiTrieuNam.mp3",
    Image: "./asset/img/denvau.png",
  },
  {
    name: "Đừng làm trái tim anh đau",
    singer: "Sơn Tùng M-TP",
    path: "./asset/music/DungLamTraiTimAnhDau.mp3",
    Image: "./asset/img/sontung.png",
  },
  {
    name: "Thằng điên",
    singer: "Justatee x Phương Ly",
    path: "./asset/music/thangdien.mp3",
    Image: "./asset/img/thangdien.png",
  },
  {
    name: "Mặt trời của em",
    singer: "Phương Ly x Justatee",
    path: "./asset/music/MatTroiCuaEm.mp3",
    Image: "./asset/img/mattroicuaem.png",
  },
  {
    name: "Buồn Hay Vui",
    singer: "VSOUL x MCK x Obito x Ronboogz x Boyzed",
    path: "./asset/music/BuonHayVui.mp3",
    Image: "./asset/img/buonhayvui.png",
  },
];

/**
 * 1. Render songs
 * 2. Scroll top
 * 3. Play / Pause / Seek
 * 4. CD rotate
 * 5. Next / Prev
 * 6. Random
 * 7. Next / Repeat when ended
 * 8. Active song
 * 9. Scroll active song into view
 * 10. Play song when click
 */
const $ = document.querySelector.bind(document);
const $$ = document.querySelectorAll.bind(document);
const PLAYER_STORAGE_KEY = "TanDat";

const heading = $("header h2");
const cdThumb = $(".cd-thumb");
const audio = $("#audio");
const cd = $(".cd");
const btnPlay = $(".btn-toggle-play");
const player = $(".player");
const progress = $("#progress");
const nextBtn = $(".btn-next");
const prevBtn = $(".btn-prev");
const randomBtn = $(".btn-random");
const repeatBtn = $(".btn-repeat");
const playList = $(".playlist");

const app = {
  currentIndex: 0,
  isPlaying: false,
  isRepeat: false,
  songs: songs,
  config: JSON.parse(localStorage.getItem(PLAYER_STORAGE_KEY)) || {},
  setConfig: function (key, value) {
    this.config[key] = value;
    localStorage.setItem(PLAYER_STORAGE_KEY, JSON.stringify(this.config));
  },
  render: function () {
    const htmls = this.songs.map((song, index) => {
      return `
         <div class="song ${
           index === this.currentIndex ? "active" : ""
         }" data-index = "${index}">
          <div
            class="thumb"
            style="
              background-image: url('${song.Image}');
            "
          ></div>
          <div class="body">
            <h3 class="title">${song.name}</h3>
            <p class="author">${song.singer}</p>
          </div>
          <div class="option">
            <i class="fas fa-ellipsis-h"></i>
          </div>
        </div>
        `;
    });
    $(".playlist").innerHTML = htmls.join("");
  },
  defineProperties: function () {
    Object.defineProperty(this, "currentSong", {
      get: function () {
        return this.songs[this.currentIndex];
      },
    });
  },
  handleEvent: function () {
    const _this = this;
    // Xu Ly CD quay / dung
    const cdThumbAnimate = cdThumb.animate(
      [
        {
          transform: "rotate(360deg)",
        },
      ],
      {
        duration: 10000, // 10 seconds
        iterations: Infinity,
      }
    );
    cdThumbAnimate.pause();
    // Xu Ly Phong To Thu Nho
    const cdWidth = cd.offsetWidth;
    document.onscroll = function () {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const newCdWidth = cdWidth - scrollTop;
      cd.style.width = newCdWidth > 0 ? newCdWidth + "px" : 0;
      cd.style.opacity = newCdWidth / cdWidth;
    };

    // Xu Ly khi click play
    btnPlay.onclick = function () {
      if (_this.isPlaying) {
        audio.pause();
      } else {
        audio.play();
      }
    };
    //   Khi song duoc play
    audio.onplay = function () {
      _this.isPlaying = true;
      player.classList.add("playing");
      cdThumbAnimate.play();
    };
    //   Khi song pause
    audio.onpause = function () {
      _this.isPlaying = false;
      player.classList.remove("playing");
      cdThumbAnimate.pause();
    };
    //   Khi tien do bai hat thay doi
    audio.ontimeupdate = function () {
      if (audio.duration) {
        const progressPercent = Math.floor(
          (audio.currentTime / audio.duration) * 100
        );
        progress.value = progressPercent;
      }
    };
    //   Xu Ly khi tua song
    progress.oninput = function (e) {
      const seekTime = (audio.duration / 100) * e.target.value;
      audio.currentTime = seekTime;
    };
    // Xu Ly Khi Next Song
    nextBtn.onclick = function () {
      _this.nextSong();
      audio.play();
    };
    // Xu Ly Khi Prev Song
    prevBtn.onclick = function () {
      _this.prevSong();
      audio.play();
    };
    // Random Song
    randomBtn.onclick = function (e) {
      _this.playRandomSong();
      audio.play();
    };
    // Xu ly lap lai mot song
    repeatBtn.onclick = function (e) {
      _this.isRepeat = !_this.isRepeat;
      _this.setConfig("isRepeat", _this.isRepeat);
      repeatBtn.classList.toggle("active", this.isRepeat);
    };
    // Xu ly next song khi audio ended
    audio.onended = function () {
      if (_this.isRepeat) {
        audio.play();
      } else {
        _this.nextSong();
        audio.play();
      }
    };
    // Xu Ly Khi Click vao playlist
    playList.onclick = function (e) {
      const songNode = e.target.closest(".song:not(.active)");
      if (songNode || e.target.closest(".option")) {
        // Xu Ly Khi Click Vao Song
        if (songNode) {
          _this.currentIndex = songNode.dataset.index;
          _this.loadCurrentSong();
          audio.play();
          _this.updateSongActive();
        }
      }
    };
  },
  loadCurrentSong: function () {
    heading.innerText = this.currentSong.name;
    cdThumb.style.backgroundImage = `url('${this.currentSong.Image}')`;
    audio.src = this.currentSong.path;
  },
  loadConfig: function () {
    this.isRepeat = this.config.isRepeat;
  },
  nextSong: function () {
    this.currentIndex++;
    if (this.currentIndex >= this.songs.length) {
      this.currentIndex = 0;
    }
    this.loadCurrentSong();
    this.updateSongActive();
  },
  prevSong: function () {
    this.currentIndex--;
    if (this.currentIndex < 0) {
      this.currentIndex = this.songs.length - 1;
    }
    this.loadCurrentSong();
    this.updateSongActive();
  },
  playRandomSong: function () {
    let newIndex;
    do {
      newIndex = Math.floor(Math.random() * this.songs.length);
    } while (newIndex === this.currentIndex);
    this.currentIndex = newIndex;
    this.loadCurrentSong();
    this.updateSongActive();
  },
  updateSongActive: function () {
    const currentActive = $(".song.active");
    if (currentActive) {
      currentActive.classList.remove("active");
    }
    const newActive = $$(".song")[this.currentIndex];
    if (newActive) {
      newActive.classList.add("active");
    }
  },
  start: function () {
    // Gan Cau Hinh Tu Config vao App
    this.loadConfig();
    // Dinh Nghia Cac Thuoc Tinh Cho Object
    this.defineProperties();

    // Lang Nghe / Xu Ly Cac Su Kien (DOM Object)
    this.handleEvent();

    // Tai thong tin bai hat dau tien vao UI
    this.loadCurrentSong();

    // Render playlist
    this.render();

    repeatBtn.classList.toggle("active", this.isRepeat);
  },
};

app.start();
