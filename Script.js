const supabaseUrl = "https://obnhbjrlyizdlozpgjzj.supabase.co";
const supabaseKey = "sb_publishable_i01a77qaGRm86lMDCKIqbg_YMaxt0Zt";

const supabaseClient = supabase.createClient(
    supabaseUrl,
    supabaseKey
);
document.getElementById("signup-btn").addEventListener("click", async function () {

    const name = document.getElementById("name").value.trim();
    const birthdate = document.getElementById("birthdate").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    if (!name || !birthdate || !email || !password) {
        alert("Please fill in all fields.");
        return;
    }

    const { data, error } = await supabaseClient.auth.signUp({
        email: email,
        password: password,
        options: {
            data: {
                name: name,
                birthdate: birthdate
            }
        }
    });

    if (error) {
        alert(error.message);
        return;
    }

    alert("Sign up successful! Please check your email.");

});

document.getElementById("login-btn").addEventListener("click", async function () {

    const email = document.getElementById("login-email").value;
    const password = document.getElementById("login-password").value;

    const { data, error } = await supabaseClient.auth.signInWithPassword({
        email: email,
        password: password
    });

    if (error) {
        alert(error.message);
        return;
    }

    document.getElementById("signup-section").hidden = true;
    document.getElementById("login-section").hidden = true;
    document.getElementById("birthday-section").hidden = false;

    showBirthday(data.user.id);
});

async function showBirthday(userId) {

    const { data, error } = await supabaseClient
        .from("profiles")
        .select("name, birthdate")
        .eq("id", userId)
        .single();

    if (error) {
        alert(error.message);
        return;
    }

    const today = new Date();
    const [year, month, day] = data.birthdate.split("-").map(Number);

    const currentYear = today.getFullYear();

    let birthday = Date.UTC(currentYear, month - 1, day);

    const todayDate = Date.UTC(
        currentYear,
        today.getMonth(),
        today.getDate()
    );

    if (birthday < todayDate) {
        birthday = Date.UTC(currentYear + 1, month - 1, day);
    }

    const daysLeft = (birthday - todayDate) / (1000 * 60 * 60 * 24);

    if (daysLeft === 0) {
        document.getElementById("birthday-message").textContent =
            "Happy Birthday, " + data.name + "!";

        getRandomQuote();

    } else {
        document.getElementById("birthday-message").textContent =
            daysLeft + " DAYS LEFT";

        document.getElementById("quote").textContent =
            "UNTIL YOUR BIRTHDAY!";

        document.getElementById("author").textContent = "";
    }
}

async function getRandomQuote() {

    try {
       const response = await fetch("https://dummyjson.com/quotes");
        if (!response.ok) {
            throw new Error("Unable to load quotes");
        }

        
        const quotes = (await response.json()).quotes;
        const randomIndex = Math.floor(Math.random() * quotes.length);

        const randomQuote = quotes[randomIndex];

        document.getElementById("quote").textContent =
           
        randomQuote.quote;
        document.getElementById("author").textContent =
            randomQuote.author || "Unknown";

    } catch (error) {
        document.getElementById("quote").textContent =
            "Wishing you a wonderful birthday!";

        document.getElementById("author").textContent = "";
    }
}

document.getElementById("logout-btn").addEventListener("click", async function () {

    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        alert(error.message);
        return;
    }

    document.getElementById("birthday-section").hidden = true;
    document.getElementById("signup-section").hidden = false;
    document.getElementById("login-section").hidden = false;

    document.getElementById("login-email").value = "";
    document.getElementById("login-password").value = "";

});

