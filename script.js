import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.0/firebase-app.js";
import { getFirestore, collection, getDocs, addDoc } from "https://www.gstatic.com/firebasejs/11.0.0/firebase-firestore.js";

const titles = [
      { title: "Prisoners", year: 2013, kind: "فیلم", genre: "تاوان", genres: ["دراما"], rating: "8.1", cast: "Hugh Jackman، Jake Gyllenhaal، Viola Davis، Maria Bello", description: "دوو کچ ون دەبن و باوکەکەیان لەگەڵ کارآگەی کەسییەکە توشی بیرکردنەوەی سەخت دەبێتەوە بۆ دۆزینەوەی وڵامی چیرۆکی ناڕەوا و مەترسیدار.", video: "bpXfcTF6iVk", image: "posters/prisoners.jpg", poster: "linear-gradient(145deg,#1a1718,#5e4d49 50%,#c4a06f)" },
      { title: "Interstellar", year: 2014, kind: "فیلم", genre: "زانستی-خەیاڵی", rating: "8.7", cast: "Matthew McConaughey، Anne Hathaway، Jessica Chastain", description: "لە داهاتوویەکی دووردا، گرووپێک گەشتێکی مەترسیدار دەکەن بۆ دۆزینەوەی ماڵێکی نوێ بۆ مرۆڤایەتی.", video: "zSWdZVtXT7E", image: "posters/interstellar.jpg", poster: "linear-gradient(145deg,#171328,#6555a5 46%,#c4a5ff)" },
      { title: "Inception", year: 2010, kind: "فیلم", genre: "ئەکشن", rating: "8.8", cast: "Leonardo DiCaprio، Joseph Gordon-Levitt، Elliot Page", description: "دزێکی شارەزا لە دزینی نهێنی لە ناخی خەودا، ئەرکێکی نامۆی وەردەگرێت: دانانی بیرۆکەیەک لە مێشکی کەسێکدا.", video: "YoHD9XEInc0", image: "posters/inception.jpg", poster: "linear-gradient(145deg,#101629,#364c86 50%,#9077d9)" },
      { title: "Dune: Part Two", year: 2024, kind: "فیلم", genre: "زانستی-خەیاڵی", genres: ["فانتازیا"], rating: "8.5", cast: "Timothée Chalamet، Zendaya، Rebecca Ferguson", description: "پۆڵ ئاترایدس لەگەڵ چانی دەبێت و ڕێگای خۆی لەنێوان خەبات و چارەنووسی جیهاندا دەدۆزێتەوە.", video: "Way9Dexny3w", image: "posters/dune.jpg", poster: "linear-gradient(155deg,#211732,#643d8f 48%,#bd87ed)" },
      { title: "The Dark Knight", year: 2008, kind: "فیلم", genre: "ئەکشن", genres: ["تاوان"], rating: "9.0", cast: "Christian Bale، Heath Ledger، Aaron Eckhart", description: "باتمان وەک بەربەستێک لەبەردەم جوکر دەوەستێت؛ کەسێک کە شاری گۆتهام دەخاتە ناو ئاژاوە.", video: "EXeTwQWrcwY", image: "posters/dark-knight.jpg", poster: "linear-gradient(150deg,#11121d,#463369 52%,#9c76ce)" },
      { title: "The Matrix", year: 1999, kind: "فیلم", genre: "زانستی-خەیاڵی", genres: ["ئەکشن"], rating: "8.7", cast: "Keanu Reeves، Laurence Fishburne، Carrie-Anne Moss", description: "هاکەرێک دەزانێت جیهانی دەوروبەری خەیاڵییە و دەبێت ڕاستییەکە بدۆزێتەوە.", video: "vKQi3bBA1y8", image: "posters/matrix.jpg", poster: "linear-gradient(145deg,#111624,#32436d 50%,#9d81d0)" },
      { title: "Oppenheimer", year: 2023, kind: "فیلم", genre: "دراما", rating: "8.3", cast: "Cillian Murphy، Emily Blunt، Robert Downey Jr.", description: "چیرۆکی ژیانی ڕۆبەرت ئۆپەنهایمر و بەشداریی لە پڕۆژەی مانهەتن و دروستکردنی یەکەم چەکی ناوکییە.", video: "uYPbbksJxIg", image: "posters/oppenheimer.jpg", poster: "linear-gradient(145deg,#26162c,#72406c 48%,#e09a7a)" },
      { title: "Avatar: The Way of Water", year: 2022, kind: "فیلم", genre: "زانستی-خەیاڵی", rating: "7.5", cast: "Sam Worthington، Zoe Saldaña، Sigourney Weaver", description: "خێزانی جەیک و نایتری لەسەر پاندۆرا پەنا دەبەن و لەگەڵ هێزێکی نوێ ڕووبەڕوو دەبنەوە.", video: "d9MyW72ELq0", image: "posters/avatar.jpg", poster: "linear-gradient(145deg,#10213b,#246d91 50%,#82c4d2)" },
      { title: "John Wick: Chapter 4", year: 2023, kind: "فیلم", genre: "ئەکشن", genres: ["تاوان"], rating: "7.6", cast: "Keanu Reeves، Donnie Yen، Bill Skarsgård", description: "جۆن ویک ڕێگایەک بۆ ئازادی دەدۆزێتەوە، بەڵام دەبێت لەگەڵ دوژمنێکی بەهێز ڕووبەڕوو ببێتەوە.", video: "qEVUtrk8_B4", image: "posters/john-wick.jpg", poster: "linear-gradient(145deg,#101322,#353b63 50%,#8d70aa)" },
      { title: "Spider-Man: No Way Home", year: 2021, kind: "فیلم", genre: "ئەکشن", genres: ["زانستی-خەیاڵی"], rating: "8.2", cast: "Tom Holland، Zendaya، Benedict Cumberbatch", description: "پیتەر پارکر ناوی خۆی لەگەڵ ناسینی جیهان دەپۆشێت و لەگەڵ کێشەیەکی ناوچەیی بەرانبەر دەبێتەوە.", video: "JfVOs4VSpmA", image: "posters/spider-man-no-way-home.jpg", poster: "linear-gradient(145deg,#171327,#7e2d3d 50%,#d1a26d)" },
      { title: "Joker", year: 2019, kind: "فیلم", genre: "دراما", genres: ["تاوان"], rating: "8.4", cast: "Joaquin Phoenix، Robert De Niro، Zazie Beetz", description: "ئارتهر فلێک، کۆمیدیانێکی پەککەوتوو لە گۆتهامدا دەگۆڕێت بۆ کەسێکی مەترسیدار کە جیهانیی تر پێناسە دەکات.", video: "zAGVQLHvwOY", image: "posters/joker.jpg", poster: "linear-gradient(145deg,#13202a,#3c5361 50%,#9c7180)" },
      { title: "Tenet", year: 2020, kind: "فیلم", genre: "ئەکشن", genres: ["زانستی-خەیاڵی", "تاوان"], rating: "7.3", cast: "John David Washington، Robert Pattinson، Elizabeth Debicki", description: "مامۆرێک بۆ پاراستنی کات هەوڵ دەدات ژیانی جیهان ڕووبەڕوو ببات لە توێژینەوەی زمان.", video: "LdOM0x0XDMo", image: "posters/tenet.jpg", poster: "linear-gradient(145deg,#101827,#45506a 50%,#c08a65)" },
      { title: "Parasite", year: 2019, kind: "فیلم", genre: "دراما", genres: ["تاوان", "کۆمیدی"], rating: "8.5", cast: "Song Kang-ho، Lee Sun-kyun، Cho Yeo-jeong", description: "خێزانێکی هەژار بە هۆی کاریگەری لە مالێکی دەوڵەمەنددا کارەکان بەدەست دەهێنن، ئێستا کێشەیەکی نەگونجاو دەست پێدەکات.", video: "5xH0HfJHsaY", image: "posters/parasite.jpg", poster: "linear-gradient(145deg,#191728,#4a4b63 50%,#9f8b69)" },
      { title: "Forrest Gump", year: 1994, kind: "فیلم", genre: "دراما", genres: ["کۆمیدی"], rating: "8.8", cast: "Tom Hanks، Robin Wright، Gary Sinise", description: "مردنی مردییەکی مێژووە، فورست گومپ لە خەونیەکەدا سفرەی سەختی ژیان دەکات و کەسێکی تر دەگەڕێنێت.", video: "bLvqoHBptjg", image: "posters/forrest-gump.jpg", poster: "linear-gradient(145deg,#173044,#768b73 50%,#d2bd88)" },
      { title: "Doctor Strange in the Multiverse of Madness", year: 2022, kind: "فیلم", genre: "ئەکشن", genres: ["فانتازیا", "زانستی-خەیاڵی"], rating: "6.9", cast: "Benedict Cumberbatch، Elizabeth Olsen، Xochitl Gomez", description: "د. سترەنج لە جیهانی جیاوازەکاندا گەشت دەکات بۆ پاراستن لە مەترسییەکی مەترسیدار.", video: "aWzlQ2N6qqg", image: "posters/doctor-strange.jpg", poster: "linear-gradient(145deg,#1a1126,#633060 50%,#c58c55)" },
    ];
    const grid = document.getElementById("grid");
    const search = document.getElementById("search");
    const modal = document.getElementById("modal");
    let activeGenre = "هەموو";
    let activeKind = "هەموو";
    let featuredTitle = null;

    function setFeaturedTitle(item) {
      featuredTitle = item;
      document.getElementById("hero-title").textContent = item.title;
      document.getElementById("hero-description").textContent = item.description;
      document.getElementById("hero-rating").textContent = "⭐ " + item.rating;
      document.getElementById("hero-year").textContent = item.year;
      document.getElementById("hero-genre").textContent = item.genre;
      document.getElementById("hero-art").style.background =
        `radial-gradient(ellipse at 50% 35%, rgba(168,85,247,.2), transparent 55%), url("${item.image}") center / cover`;
    }

    function render() {
      const query = search.value.trim().toLocaleLowerCase();
      const filtered = titles.filter(item => {
        const matchesGenre = activeGenre === "هەموو" || item.genre === activeGenre || (item.genres && item.genres.includes(activeGenre));
        const matchesKind = activeKind === "هەموو" || item.kind === activeKind;
        const searchable = (item.title + " " + item.cast + " " + item.genre + " " + (item.genres || []).join(" ") + " " + item.kind).toLocaleLowerCase();
        return matchesGenre && matchesKind && searchable.includes(query);
      });
      grid.innerHTML = filtered.map((item, index) => `
        <article class="card" tabindex="0" role="button" aria-label="بینینی تریلەری ${item.title}" data-index="${titles.indexOf(item)}">
          <div class="poster" style="--poster:${item.poster}">
            <img class="poster-image" src="${item.image}" alt="وێنەی ${item.title}" loading="lazy" decoding="async">
            <span class="badge">${item.kind}</span><span class="play-icon" aria-hidden="true">▶</span>
            <div class="poster-title"><strong>${item.title}</strong><small>${item.year}　·　${item.genre}</small></div>
          </div>
          <div class="card-info"><div class="card-title"><h3>${item.title}</h3><span class="rating">★ ${item.rating}</span></div><p>${item.kind}　·　${item.genre}</p></div>
        </article>`).join("");
      document.getElementById("empty").style.display = filtered.length ? "none" : "block";
      grid.querySelectorAll(".card").forEach(card => {
        card.addEventListener("click", () => openTitle(titles[Number(card.dataset.index)]));
        card.addEventListener("keydown", event => {
          if (event.key === "Enter" || event.key === " ") { event.preventDefault(); openTitle(titles[Number(card.dataset.index)]); }
        });
      });
      grid.querySelectorAll(".poster-image").forEach(image => image.addEventListener("error", () => image.remove()));
    }
    function openTitle(item) {
      document.getElementById("modal-title").textContent = item.title;
      document.getElementById("modal-kind").textContent = item.kind;
      document.getElementById("modal-year").textContent = item.year;
      document.getElementById("modal-rating").textContent = "★ " + item.rating;
      document.getElementById("modal-genre").textContent = item.genre;
      document.getElementById("modal-description").textContent = item.description;
      const castNames = item.cast.split("،").map(name => name.trim());
      document.getElementById("modal-cast").innerHTML = "ئەکتەران: " + castNames.map(name => {
        const registered = actors.find(actor => actor.name === name);
        return registered
          ? `<button class="cast-name" data-cast="${name}">${name}</button>`
          : `<span>${name}</span>`;
      }).join("، ");
      document.getElementById("modal-cast").querySelectorAll(".cast-name").forEach(button => {
        button.addEventListener("click", event => {
          event.stopPropagation();
          const actor = actors.find(item => item.name === button.dataset.cast);
          if (actor) openActor(actor);
        });
      });
      const poster = document.getElementById("modal-poster");
      poster.src = item.image;
      poster.alt = "وێنەی " + item.title;
      document.getElementById("video").src = "";
      document.getElementById("video").classList.remove("playing");
      const fullUrl = getSavedMovieUrl(item.title);
      document.getElementById("movie-player").pause();
      document.getElementById("movie-player").removeAttribute("src");
      document.getElementById("movie-player").classList.remove("playing");
      document.getElementById("link-panel").classList.remove("open");
      document.getElementById("watch-full").dataset.movie = item.title;
      document.getElementById("watch-full").disabled = !fullUrl;
      document.getElementById("watch-full").textContent = fullUrl ? "▶　فیلمی تەواو ببینە" : "فیلمی تەواو هێشتا زیاد نەکراوە";
      document.getElementById("watch-trailer").dataset.video = item.video;
      modal.classList.add("open");
      document.getElementById("close").focus();
    }
    function closeModal() {
      modal.classList.remove("open");
      document.getElementById("video").src = "";
      document.getElementById("video").classList.remove("playing");
      const player = document.getElementById("movie-player");
      player.pause();
      player.removeAttribute("src");
      player.load();
      player.classList.remove("playing");
    }
    function getSavedMovieUrl(title) {
      try { return JSON.parse(localStorage.getItem("nobleMovieLinks") || "{}")[title] || ""; }
      catch { return ""; }
    }
    function saveMovieUrl(title, url) {
      let links = {};
      try { links = JSON.parse(localStorage.getItem("nobleMovieLinks") || "{}"); } catch {}
      links[title] = url;
      localStorage.setItem("nobleMovieLinks", JSON.stringify(links));
    }
    document.getElementById("watch-trailer").addEventListener("click", event => {
      const video = document.getElementById("video");
      video.src = "https://www.youtube-nocookie.com/embed/" + event.currentTarget.dataset.video + "?autoplay=1&rel=0";
      video.classList.add("playing");
      video.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
    document.getElementById("watch-full").addEventListener("click", event => {
      const url = getSavedMovieUrl(event.currentTarget.dataset.movie);
      if (!url) return;
      document.getElementById("video").src = "";
      document.getElementById("video").classList.remove("playing");
      const player = document.getElementById("movie-player");
      player.src = url;
      player.classList.add("playing");
      player.load();
      player.play().catch(() => {});
      player.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
    document.getElementById("add-movie-link").addEventListener("click", () => {
      const title = document.getElementById("modal-title").textContent;
      const panel = document.getElementById("link-panel");
      const input = document.getElementById("movie-link-input");
      input.value = getSavedMovieUrl(title);
      panel.classList.add("open");
      input.focus();
    });
    document.getElementById("save-movie-link").addEventListener("click", () => {
      const title = document.getElementById("modal-title").textContent;
      const input = document.getElementById("movie-link-input");
      const url = input.value.trim();
      if (!/^https?:\/\/.+/i.test(url)) {
        input.setCustomValidity("لینکی ڕاستەقینەی MP4/HLS دابنێ");
        input.reportValidity();
        return;
      }
      input.setCustomValidity("");
      saveMovieUrl(title, url);
      document.getElementById("watch-full").dataset.movie = title;
      document.getElementById("watch-full").disabled = false;
      document.getElementById("watch-full").textContent = "▶　فیلمی تەواو ببینە";
      document.getElementById("link-panel").classList.remove("open");
    });
    document.getElementById("cancel-movie-link").addEventListener("click", () => {
      document.getElementById("link-panel").classList.remove("open");
    });
    document.querySelectorAll(".chip").forEach(chip => chip.addEventListener("click", () => {
      document.querySelector(".chip.selected").classList.remove("selected");
      chip.classList.add("selected");
      activeGenre = chip.dataset.genre;
      render();
    }));
    document.querySelectorAll("nav a[data-kind]").forEach(link => link.addEventListener("click", () => {
      activeKind = link.dataset.kind;
      activeGenre = "هەموو";
      document.querySelector(".chip.selected").classList.remove("selected");
      document.querySelector('.chip[data-genre="هەموو"]').classList.add("selected");
      document.querySelectorAll("nav a").forEach(item => item.classList.toggle("active", item === link));
      render();
    }));
    document.querySelector('nav a[href="#home"]').addEventListener("click", () => {
      activeKind = "هەموو";
      activeGenre = "هەموو";
      document.querySelector(".chip.selected").classList.remove("selected");
      document.querySelector('.chip[data-genre="هەموو"]').classList.add("selected");
      search.value = "";
      document.querySelectorAll("nav a").forEach(item => item.classList.toggle("active", item === document.querySelector('nav a[href="#home"]')));
      render();
    });
    const actors = [
      { name: "Matthew McConaughey", role: "ئەکتەری ئەمریکی", bio: "ئەکتەر و بەرهەمھێنەری ئەمریکی، بە ناوچەیی ناسراوە بە بەرچاوکراوەتی لە دراما و فیلمی زانستی-خەیاڵی.", movies: "Interstellar، The Dark Knight Rises", image: "actors/matthew_mcconaughey.jpg" },
      { name: "Leonardo DiCaprio", role: "ئەکتەری ئەمریکی", bio: "ئەکتەرێکی بەناوبانگ و براوەی خەڵاتی ئۆسكار، ناسراوە بە وەبەرهێنانی خولیایی و چەندین کردارە بەهێزەکان.", movies: "Inception، Titanic، The Wolf of Wall Street", image: "actors/leonardo_dicaprio.jpg" },
      { name: "Timothée Chalamet", role: "ئەکتەری ئەمریکی و فەرەنسی", bio: "ئەکتەرێکی ئەمریکی-فەرەنسی کە لە دراما و چیرۆکی زانستی-خەیاڵی ناوبانگ بەدەست هێنا.", movies: "Dune: Part Two، Call Me by Your Name", image: "actors/timothee_chalamet.jpg" },
      { name: "Christian Bale", role: "ئەکتەری ئینگلیزی", bio: "ئەکتەرێکی کەشەبەر کە بە وەگۆڕینی جەستەیی و کردارە دراماتیکییەکان ناسراوە.", movies: "The Dark Knight، American Psycho", image: "actors/christian_bale.jpg" },
      { name: "Keanu Reeves", role: "ئەکتەری کەنەدایی", bio: "ئەکتەرێکی ناسراو بە کردارەکانی The Matrix و John Wick لە ژانەرەکانی ئەکشن و زانستی-خەیاڵی.", movies: "The Matrix، John Wick: Chapter 4", image: "actors/keanu_reeves.jpg" },
      { name: "Cillian Murphy", role: "ئەکتەری ئیرلەندی", bio: "ئەکتەری ئیرلەندی کە بە کارکردن لە فیلمی دراما و مێژوویی ناسراوە.", movies: "Oppenheimer، Inception، 28 Days Later", image: "actors/cillian_murphy.jpg" },
      { name: "Tom Holland", role: "ئەکتەری بەریتانی", bio: "ئەکتەری بەریتانی و ناسراو بە کردارەکەی وەک Spider-Man لە جیهانی Marvel.", movies: "Spider-Man: No Way Home، The Impossible", image: "actors/tom_holland.jpg" },
      { name: "Joaquin Phoenix", role: "ئەکتەری ئەمریکی", bio: "ئەکتەر و براوەی خەڵاتی ئۆسكار کە بە کاری دراماتیکی و کردارە قووڵەکان ناسراوە.", movies: "Joker، Gladiator، Walk the Line", image: "actors/joaquin_phoenix.jpg" },
      { name: "John David Washington", role: "ئەکتەری ئەمریکی", bio: "ئەکتەر و یاریزانی پێشووی ئەمریکی کە لە دراما و ئەکشن ناوبانگ بەدەست هێنا.", movies: "Tenet، BlacKkKlansman", image: "actors/john_david_washington.jpg" },
      { name: "Song Kang-ho", role: "ئەکتەری کۆریای باشوور", bio: "یەکێک لە ئەکتەرە ناودارەکانی سینەمای کۆریا و کۆفری خامەیی پێوەرە.", movies: "Parasite، The Host، Memories of Murder", image: "actors/song_kang-ho.jpg" },
      { name: "Tom Hanks", role: "ئەکتەر و بەرهەمھێنەری ئەمریکی", bio: "ئەکتەرێکی بەناوبانگ و براوەی دوو خەڵاتی ئۆسكار بە پێچەوانەی کاری فرەبەشە.", movies: "Forrest Gump، Cast Away، Saving Private Ryan", image: "actors/tom_hanks.jpg" },
      { name: "Benedict Cumberbatch", role: "ئەکتەری ئینگلیزی", bio: "ئەکتەرێکی ئینگلیزی کە بە Doctor Strange و شارەزاییی کاری دراما ناسراوە.", movies: "Doctor Strange، The Imitation Game", image: "actors/benedict_cumberbatch.jpg" }
      ,{ name: "Jake Gyllenhaal", role: "ئەکتەری ئەمریکی", bio: "ئەکتەرێکی ئەمریکی کە لە دەرچەی دراما، تاوان و فیلمە سیاسییەکان ناسراوە.", movies: "Prisoners، Nightcrawler، Brokeback Mountain", image: "actors/jake_gyllenhaal.jpg" }
      ,{ name: "Hugh Jackman", role: "ئەکتەری ئوسترالیایی", bio: "ئەکتەر و گۆرانیبێژی ئوسترالیایی کە لە ئەکشن، دراما و شانۆ ناسراوە.", movies: "Prisoners، Les Misérables، Logan", image: "actors/hugh_jackman.jpg" }
      ,{ name: "Viola Davis", role: "ئەکتەرەی ئەمریکی", bio: "ئەکتەرەیەکی ئەمریکی و براوەی خەڵاتی ئۆسكار کە بە کاری دراماتیکی و درێژبەردە ناسراوە.", movies: "Prisoners، Fences، The Help", image: "actors/viola_davis.jpg" }
      ,{ name: "Anne Hathaway", role: "ئەکتەرەی ئەمریکی", bio: "ئەکتەرەیەکی ئەمریکی و براوەی خەڵاتی ئۆسكار، بە کردارە جیاوازەکانی لە دراما و کۆمیدی ناسراوە.", movies: "Interstellar، Les Misérables، The Devil Wears Prada", image: "actors/anne_hathaway.jpg" }
      ,{ name: "Zendaya", role: "ئەکتەرەی ئەمریکی", bio: "ئەکتەرە و گۆرانیبێژی ئەمریکی کە لە Dune و ئاسۆی مۆدێری سینەما ناوبانگی هەیە.", movies: "Dune: Part Two، Spider-Man: No Way Home، Euphoria", image: "actors/zendaya.jpg" }
      ,{ name: "Jessica Chastain", role: "ئەکتەرەی ئەمریکی", bio: "ئەکتەرەیەکی ئەمریکی و بەرهەمھێنەر بە بریارەکردن لە کردارە دراماتیکی و پشتیوانییەکان ناسراوە.", movies: "Interstellar، The Eyes of Tammy Faye، Zero Dark Thirty", image: "actors/jessica_chastain.jpg" }
      ,{ name: "Scarlett Johansson", role: "ئەکتەرەی ئەمریکی", bio: "ئەکتەرەیەکی ئەمریکی کە لە داهاتووی سینەمای ئەکشن و دراما بووە بە ستێمێن.", movies: "Lucy، Marriage Story، The Avengers", image: "actors/scarlett_johansson.jpg" }
      ,{ name: "Margot Robbie", role: "ئەکتەرەی ئوسترالیایی", bio: "ئەکتەرەیەکی ئوسترالیایی و بەرهەمھێنەر کە لە فیلمی دراما و کۆمیدیدا ناوبانگ بەدەست هێنا.", movies: "The Wolf of Wall Street، Barbie، I، Tonya", image: "actors/margot_robbie.jpg" }
      ,{ name: "Emma Stone", role: "ئەکتەرەی ئەمریکی", bio: "ئەکتەرەیەکی ئەمریکی و براوەی خەڵاتی ئۆسكار، بە کردارە کۆمیدی و دراماتیکی ناسراوە.", movies: "La La Land، Poor Things، The Favourite", image: "actors/emma_stone.jpg" }
      ,{ name: "Julia Roberts", role: "ئەکتەرەی ئەمریکی", bio: "ئەکتەرەیەکی بەناوبانگ و براوەی خەڵاتی ئۆسكار لە سینەمای ئەمریکیدا.", movies: "Pretty Woman، Erin Brockovich، Notting Hill", image: "actors/julia_roberts.jpg" }
      ,{ name: "Angelina Jolie", role: "ئەکتەرەی ئەمریکی", bio: "ئەکتەرەی ئەمریکی، بەرهەمھێنەر و چالاکوانە کە بە کردارەکانی ئەکشن و دراما ناسراوە.", movies: "Maleficent، Lara Croft، Mr. & Mrs. Smith", image: "actors/angelina_jolie.jpg" }
    ];
    const actorGrid = document.getElementById("actor-grid");
    actorGrid.innerHTML = actors.map((actor, index) => `
      <article class="actor-card" tabindex="0" role="button" data-actor="${index}" aria-label="بینینی زانیاریی ${actor.name}">
        <img src="${actor.image}" alt="${actor.name}" loading="lazy" decoding="async">
        <h3>${actor.name}</h3>
        <p>${actor.role}</p>
      </article>`).join("");
    const actorModal = document.getElementById("actor-modal");
    function openActor(actor) {
      document.getElementById("actor-modal-name").textContent = actor.name;
      document.getElementById("actor-modal-bio").textContent = actor.bio;
      document.getElementById("actor-modal-movies").textContent = "فیلمە ناودارەکان: " + actor.movies;
      document.getElementById("actor-modal-image").src = actor.image;
      document.getElementById("actor-modal-image").alt = actor.name;
      actorModal.classList.add("open");
    }
    actorGrid.querySelectorAll(".actor-card").forEach(card => {
      card.addEventListener("click", () => openActor(actors[Number(card.dataset.actor)]));
      card.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") openActor(actors[Number(card.dataset.actor)]);
      });
    });
    document.getElementById("actor-close").addEventListener("click", () => actorModal.classList.remove("open"));
    actorModal.addEventListener("click", event => { if (event.target === actorModal) actorModal.classList.remove("open"); });
    document.addEventListener("keydown", event => { if (event.key === "Escape" && actorModal.classList.contains("open")) actorModal.classList.remove("open"); });
    search.addEventListener("input", render);
    document.getElementById("hero-play").addEventListener("click", () => openTitle(featuredTitle || titles[0]));
    document.getElementById("close").addEventListener("click", closeModal);
    modal.addEventListener("click", event => { if (event.target === modal) closeModal(); });
    document.addEventListener("keydown", event => { if (event.key === "Escape" && modal.classList.contains("open")) closeModal(); });
    const authModal = document.getElementById("auth-modal");
    const accountButton = document.getElementById("account-button");
    const authForm = document.getElementById("auth-form");
    const profilePanel = document.getElementById("profile-panel");
    const authError = document.getElementById("auth-error");
    let authMode = "signup";

    function getLocalAccounts() {
      try { return JSON.parse(localStorage.getItem("nobleLocalAccounts") || "[]"); }
      catch { return []; }
    }
    async function hashLocalPassword(password, salt) {
      const encoder = new TextEncoder();
      const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
      const bits = await crypto.subtle.deriveBits({
        name: "PBKDF2",
        salt: encoder.encode(salt),
        iterations: 100000,
        hash: "SHA-256"
      }, key, 256);
      return Array.from(new Uint8Array(bits), byte => byte.toString(16).padStart(2, "0")).join("");
    }
    function isGmail(email) {
      return /^[a-z0-9._%+-]+@gmail\.com$/.test(email);
    }

    async function getAccount() {
      const token = localStorage.getItem("nobleToken");
      if (!token) return null;
      if (token.startsWith("local:")) {
        const email = token.slice(6);
        return getLocalAccounts().find(account => account.email === email) || null;
      }
      try {
        const response = await fetch("/api/me", { headers: { Authorization: "Bearer " + token } });
        if (!response.ok) {
          localStorage.removeItem("nobleToken");
          return null;
        }
        const data = await response.json();
        return data.account;
      } catch { return null; }
    }
    async function showAccountState() {
      const account = await getAccount();
      if (account) {
        accountButton.textContent = "هەژماری من";
        authForm.style.display = "none";
        profilePanel.classList.add("open");
        document.getElementById("profile-name").textContent = account.name;
        document.getElementById("profile-email").textContent = account.email;
        document.getElementById("auth-title").textContent = "هەژماری من";
        authError.textContent = "";
      } else {
        accountButton.textContent = "خۆتۆمارکردن";
        authForm.style.display = "grid";
        profilePanel.classList.remove("open");
        setAuthMode(authMode);
      }
    }
    function setAuthMode(mode) {
      authMode = mode;
      document.getElementById("signup-tab").classList.toggle("active", mode === "signup");
      document.getElementById("login-tab").classList.toggle("active", mode === "login");
      document.getElementById("signup-name-wrap").style.display = mode === "signup" ? "grid" : "none";
      document.getElementById("auth-name").required = mode === "signup";
      document.getElementById("auth-password").autocomplete = mode === "login" ? "current-password" : "new-password";
      document.getElementById("auth-submit").textContent = mode === "signup" ? "دروستکردنی هەژمار" : "چونەژوورەوە";
      document.getElementById("auth-title").textContent = mode === "signup" ? "خۆتۆمارکردن" : "چونەژوورەوە";
      authError.textContent = "";
    }
    document.getElementById("signup-tab").addEventListener("click", () => setAuthMode("signup"));
    document.getElementById("login-tab").addEventListener("click", () => setAuthMode("login"));
    accountButton.addEventListener("click", () => {
      showAccountState();
      authModal.classList.add("open");
    });
    document.getElementById("auth-close").addEventListener("click", () => authModal.classList.remove("open"));
    authModal.addEventListener("click", event => { if (event.target === authModal) authModal.classList.remove("open"); });
    document.addEventListener("keydown", event => { if (event.key === "Escape" && authModal.classList.contains("open")) authModal.classList.remove("open"); });
    authForm.addEventListener("submit", async event => {
      event.preventDefault();
      const name = document.getElementById("auth-name").value.trim();
      const email = document.getElementById("auth-email").value.trim().toLowerCase();
      const password = document.getElementById("auth-password").value;
      if (!email || !password || (authMode === "signup" && !name)) {
        authError.textContent = "زانیاریی پێویستەکان تەواو بن.";
        return;
      }
      if (!isGmail(email)) {
        authError.textContent = "تەنها پۆستەخانەی Gmail ــی دروست قبوڵ دەکرێت (@gmail.com).";
        return;
      }
      authError.textContent = "چاوەڕێ بکە...";
      try {
        const response = await fetch(authMode === "signup" ? "/api/signup" : "/api/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password })
        });
        const data = await response.json();
        if (!response.ok) {
          authError.textContent = data.error || "کێشەیەک ڕوویدا.";
          return;
        }
        localStorage.setItem("nobleToken", data.token);
        authForm.reset();
        await showAccountState();
      } catch {
        const accounts = getLocalAccounts();
        if (authMode === "signup") {
          if (accounts.some(account => account.email === email)) {
            authError.textContent = "ئەم ئیمەیلە پێشتر تۆمار کراوە.";
            return;
          }
          const salt = crypto.getRandomValues(new Uint8Array(16)).join("");
          const passwordHash = await hashLocalPassword(password, salt);
          accounts.push({ name, email, passwordHash, salt });
          localStorage.setItem("nobleLocalAccounts", JSON.stringify(accounts));
          localStorage.setItem("nobleToken", "local:" + email);
          authForm.reset();
          await showAccountState();
          return;
        }
        const account = accounts.find(item => item.email === email);
        if (!account) {
          authError.textContent = "ئەم ئیمەیلە خۆتۆمار نەکراوە.";
          return;
        }
        const passwordHash = await hashLocalPassword(password, account.salt);
        if (passwordHash !== account.passwordHash) {
          authError.textContent = "وشەی نهێنی هەڵەیە.";
          return;
        }
        localStorage.setItem("nobleToken", "local:" + email);
        authForm.reset();
        await showAccountState();
      }
    });
    document.getElementById("logout-button").addEventListener("click", async () => {
      const token = localStorage.getItem("nobleToken");
      if (token) {
        await fetch("/api/logout", { method: "POST", headers: { Authorization: "Bearer " + token } }).catch(() => {});
      }
      localStorage.removeItem("nobleToken");
      await showAccountState();
    });
    showAccountState();
    setFeaturedTitle(titles[Math.floor(Math.random() * titles.length)]);
    render();

   

  const firebaseConfig = {
  apiKey: "AIzaSyBdxhMTg_Kq5AMl7-uE4L9QXF3SP_YYLE4",
  authDomain: "noble-movie.firebaseapp.com",
  projectId: "noble-movie",
  storageBucket: "noble-movie.firebasestorage.app",
  messagingSenderId: "150172700152",
  appId: "1:150172700152:web:43d16b4730f58e1d9e1a0d",
  measurementId: "G-DXBXFW7WBS"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const moviesCollection = collection(db, "movies");

async function syncMoviesFromFirestore() {
  try {
    const snapshot = await getDocs(moviesCollection);
    if (snapshot.empty) {
      console.log("کۆلێکشنی movies لە Firestore هێشتا بەتاڵە؛ داتای ناوخۆیی بەکاردێت.");
      return;
    }

    const cloudMovies = snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        title: data.title || "",
        year: data.year || "",
        kind: data.kind || "فیلم",
        genre: data.genre || "دراما",
        genres: Array.isArray(data.genres) ? data.genres : [],
        rating: data.rating ? String(data.rating) : "0.0",
        cast: data.cast || "",
        description: data.description || "",
        video: data.video || "",
        image: data.image || "",
        poster: data.poster || "linear-gradient(145deg,#1a1718,#5e4d49 50%,#c4a06f)"
      };
    });

    titles.splice(0, titles.length, ...cloudMovies);
    setFeaturedTitle(titles[Math.floor(Math.random() * titles.length)]);
    render();
    console.log("فیلمەکان لە Firestore هێنران:", titles.length);
  } catch (err) {
    console.error("کێشە لە خوێندنەوەی فیلمەکان لە Firestore:", err);
  }
}

syncMoviesFromFirestore();