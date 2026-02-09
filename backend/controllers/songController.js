import axios from "axios";

const getSongs = async (req, res) => {
  try {
    const response = await axios.get(
      `https://api.jamendo.com/v3.0/tracks/?client_id=db19661c&format=jsonpretty&limit=15`
    );
    const data = response.data;
    res.status(200).json(data);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: error.message });
  }
};

const getPlaylistByTag = async (req, res) => {
  try {
    const tag = (req.params.tag || req.query.tag || "").toString().trim();
    if (!tag)
      return res.status(400).json({ message: "Missing tag parameters" });

    const limit = parseInt(req.query.limit ?? "10", 10) || 10;
    const clientId = "db19661c";
    const params = {
      client_id: clientId,
      format: "jsonpretty",
      tags: tag,
      limit,
    };

    const response = await axios.get("https://api.jamendo.com/v3.0/tracks/", {
      params,
    });

    return res.status(200).json(response.data);
  } catch (error) {
    console.error(
      "getPlaylistTag error",
      error?.response?.data ?? error.message ?? error
    );
    return res.status(500).json({ message: "Failed to fetch" });
  }
};

const toggleFavourite = async (req, res) => {
  try {
    const user = req.user;
    const song = req.body.song;

    if (!song?.id) {
      return res.status(400).json({ message: "Song id is required" });
    }

    // ✅ Normalize image from Jamendo fields
    const normalizedSong = {
      id: song.id,
      name: song.name,
      artist_name: song.artist_name,
      duration: song.duration,
      audio: song.audio,

      // take whatever is available
      image:
        song.image ||
        song.album_image ||
        song.artist_image ||
        song.cover ||
        "",
    };

    const exists = user.favourites.find((fav) => fav.id === song.id);

    if (exists) {
      user.favourites = user.favourites.filter((fav) => fav.id !== song.id);
    } else {
      user.favourites.push(normalizedSong);
    }

    await user.save();

    return res.status(200).json(user.favourites);
  } catch (error) {
    console.error(error.message);
    return res
      .status(400)
      .json({ message: "Favourites not added, something went wrong" });
  }
};

export { getSongs, getPlaylistByTag, toggleFavourite };
