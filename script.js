const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");

const avatar = document.getElementById("avatar");
const userName = document.getElementById("name");
const bio = document.getElementById("bio");

const joinDate = document.getElementById("joinDate");
const followers = document.getElementById("followers");
const Location = document.getElementById("location");

const portfolio = document.getElementById("portfolio");

const repoList = document.getElementById("repoList");

const loading = document.getElementById("loading");
const error = document.getElementById("error");

const profileCard = document.getElementById("profileCard");

//----------------------initally-----------------------

loading.style.display = "none";
error.style.display = "none";



// SEARCH BUTTON


searchBtn.addEventListener("click", function () {

    const username = searchInput.value.trim();

    if (username === "") {
        alert("Please enter a GitHub username");
        return;
    }

    getUserData(username);

});



// ENTER KEY SUPPORT

searchInput.addEventListener("keydown", function (event) {

    if (event.key === "Enter") {

        searchBtn.click();

    }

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
// DEFAULT USER
// =======================================

getUserData("octocat");