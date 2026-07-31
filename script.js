const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");


const searchInput2 = document.getElementById("searchInput2");

const singleMode = document.getElementById("singleMode");
const battleMode = document.getElementById("battleMode");

const battleResult = document.getElementById("battleResult");

const avatar = document.getElementById("avatar");
const userName = document.getElementById("name");
const bio = document.getElementById("bio");

const joinDate = document.getElementById("joinDate");
const followers = document.getElementById("followers");
const Location = document.getElementById("location");

const portfolio = document.getElementById("portfolio");

const repoList = document.getElementById("repoList");

const repoContainer = document.querySelector(".repo-container");

const loading = document.getElementById("loading");
const error = document.getElementById("error");

const profileCard = document.getElementById("profileCard");

//----------------------initally-----------------------

loading.style.display = "none";
battleResult.style.display = "none";
profileCard.style.display = "none";
repoList.innerHTML = "";
error.style.display = "none";

profileCard.style.display = "none";
repoContainer.style.display = "none";
let isBattleMode = false;



// ======================
// MODE SWITCH
// ======================

singleMode.addEventListener("click", function () {

    isBattleMode = false;

    searchInput2.style.display = "none";

    searchBtn.innerHTML = `
        <i class="fa-solid fa-magnifying-glass"></i>
        Search
    `;

    singleMode.classList.add("active");
    battleMode.classList.remove("active");

    battleResult.style.display = "none";

});

battleMode.addEventListener("click", function () {

    isBattleMode = true;

    searchInput2.style.display = "block";

    searchBtn.innerHTML = `
        <i class="fa-solid fa-users"></i>
        Battle
    `;

    battleMode.classList.add("active");
    singleMode.classList.remove("active");

});


// SEARCH BUTTON


searchBtn.addEventListener("click", function () {

    if (isBattleMode) {

        startBattle();

    } else {

        const username = searchInput.value.trim();

        if (username === "") {

            alert("Please enter a GitHub username");

            return;

        }

        getUserData(username);

    }

});

// ENTER KEY SUPPORT

[searchInput, searchInput2].forEach(function (input) {

    input.addEventListener("keydown", function (event) {

        if (event.key === "Enter") {

            searchBtn.click();

        }

    });

});



// FETCH USER DATA


async function getUserData(username) {

    loading.style.display = "block";
    error.style.display = "none";
    profileCard.style.display = "none";
    repoList.innerHTML = "";

    try {

        const response = await fetch(`https://api.github.com/users/${username}`);

        if (!response.ok) {

            throw new Error("User Not Found");

        }

        const data = await response.json();

        displayUser(data);

        getRepositories(data.repos_url);

    }

    catch (err) {

        error.style.display = "block";

    }

    finally {

        loading.style.display = "none";

    }

}



// DISPLAY USER


function displayUser(data) {

    profileCard.style.display = "flex";
   repoContainer.style.display = "block";
    avatar.src = data.avatar_url;

    userName.textContent = data.name || data.login;

    bio.textContent = data.bio || "No Bio Available";

    joinDate.textContent = formatDate(data.created_at);

    followers.textContent = data.followers;

    location.textContent = data.location || "Not Available";

    if (data.blog) {

        portfolio.href = data.blog.startsWith("http")
            ? data.blog
            : `https://${data.blog}`;

        portfolio.textContent = data.blog;

    }

    else {

        portfolio.removeAttribute("href");

        portfolio.textContent = "No Website";

    }

}



// FORMAT DATE


function formatDate(date) {

    const options = {

        day: "numeric",
        month: "short",
        year: "numeric"

    };

    return new Date(date).toLocaleDateString("en-GB", options);

}



// FETCH REPOSITORIES


async function getRepositories(url) {

    try {

        const response = await fetch(url);

        const repos = await response.json();

        repos.sort(function (a, b) {

            return new Date(b.created_at) - new Date(a.created_at);

        });

        const latestRepos = repos.slice(0, 5);

        latestRepos.forEach(function (repo) {

            const li = document.createElement("li");

            li.innerHTML = `
                <a href="${repo.html_url}" target="_blank">
                    ${repo.name}
                </a>
            `;

            repoList.appendChild(li);

        });

    }

    catch (err) {

        console.log(err);

    }

}


// =======================================
// BATTLE MODE
// =======================================

async function startBattle() {

    const user1 = searchInput.value.trim();
    const user2 = searchInput2.value.trim();

    if (user1 === "" || user2 === "") {

        alert("Please enter both GitHub usernames.");

        return;

    }

    loading.style.display = "block";
    error.style.display = "none";
    battleResult.style.display = "none";

    try {

        const [response1, response2] = await Promise.all([

            fetch(`https://api.github.com/users/${user1}`),
            fetch(`https://api.github.com/users/${user2}`)

        ]);

        if (!response1.ok || !response2.ok) {

            throw new Error("User Not Found");

        }

        const [userData1, userData2] = await Promise.all([

            response1.json(),
            response2.json()

        ]);

        compareUsers(userData1, userData2);

    }

    catch (err) {

        error.style.display = "block";

    }

    finally {

        loading.style.display = "none";

    }

}


async function compareUsers(user1, user2) {

    const [repoResponse1, repoResponse2] = await Promise.all([

        fetch(user1.repos_url),
        fetch(user2.repos_url)

    ]);

    const repos1 = await repoResponse1.json();
    const repos2 = await repoResponse2.json();

    const stars1 = calculateStars(repos1);
    const stars2 = calculateStars(repos2);

    showBattleResult(user1, user2, stars1, stars2);

}



function calculateStars(repositories) {

    return repositories.reduce(function (total, repo) {

        return total + repo.stargazers_count;

    }, 0);

}



function showBattleResult(user1, user2, stars1, stars2) {

    battleResult.style.display = "flex";

    const winner = stars1 >= stars2 ? user1 : user2;
    const loser = stars1 >= stars2 ? user2 : user1;

    const winnerStars = stars1 >= stars2 ? stars1 : stars2;
    const loserStars = stars1 >= stars2 ? stars2 : stars1;

    battleResult.innerHTML = `

        <div class="battle-card winner">

            <img src="${winner.avatar_url}">

            <h2>${winner.name || winner.login}</h2>

            <p>⭐ Total Stars: ${winnerStars}</p>

            <div class="result-tag">
                🏆 Winner
            </div>

        </div>

        <div class="battle-card loser">

            <img src="${loser.avatar_url}">

            <h2>${loser.name || loser.login}</h2>

            <p>⭐ Total Stars: ${loserStars}</p>

            <div class="result-tag">
                ❌ Loser
            </div>

        </div>

    `;

}






