import express from "express";
import bodyParser from "body-parser";
import fetch from "node-fetch"; // node-fetch for API calls

const app = express();
const port = 3000;

app.use(express.static("public"));
app.use(bodyParser.urlencoded({ extended: true }));
app.set("view engine", "ejs");

function getWeatherIcon(condition) {
  const iconMap = {
    Clear: "clear.png",
    Rain: "rain.png",
    Clouds: "clouds.png",
    Snow: "snow.png",
    Drizzle: "drizzle.png",
    Mist: "mist.png",
    Haze: "mist.png",
    Fog: "mist.png",
  };

  return iconMap[condition] || "clear.png"; // fallback image
}

app.get("/", (req, res) => {
  res.render("index.ejs", { weather: null, error: null });
});

app.post("/submit", async (req, res) => {
  const city = req.body.city;

  const apiKey = "5f6ea83e82e0740ac7ca8f50f1dafef4";
  const apiUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apiKey}`;

  try {
    const response = await fetch(apiUrl);
    const data = await response.json();
    const condition = data.weather[0].main;
    const iconFilename = getWeatherIcon(condition);

    if (data.cod != 200) {
      res.render("index.ejs", { weather: null, error: "City not found!" });
      return;
    }

    const weather = {
      city: data.name,
      temp: Math.round(data.main.temp),
      description: data.weather[0].description,
      humidity: data.main.humidity,
      wind: data.wind.speed,
      icon: iconFilename,
    };

    res.render("index.ejs", { weather, error: null });
  } catch (error) {
    res.render("index.ejs", { weather: null, error: "Error fetching data." });
  }
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
