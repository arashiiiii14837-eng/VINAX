
const express = require("express");
const supabase = require("./supabase");

const router = express.Router();

// Register
router.post("/register", async (req, res) => {
  try {
    const { email, password, username } = req.body;

    if (!email || !password || !username) {
      return res.status(400).json({
        error: "All fields are required"
      });
    }

    if (password.length < 10) {
      return res.status(400).json({
        error: "Password must be at least 10 characters"
      });
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password
    });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    if (data.user && data.session) {
      const { error: profileError } = await supabase
        .from("profiles")
        .insert({
          id: data.user.id,
          username
        });

      if (profileError) {
        return res.status(400).json({
          error: "Account created, but profile setup failed"
        });
      }
    }

    return res.status(201).json({
      message: "Registration request successful",
      user: data.user,
      requiresEmailConfirmation: !data.session
    });
  } catch {
    return res.status(500).json({
      error: "Internal server error"
    });
  }
});

// Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      return res.status(401).json({
        error: "Invalid login credentials"
      });
    }

    return res.json({
      message: "Login successful",
      user: data.user,
      session: data.session
    });
  } catch {
    return res.status(500).json({
      error: "Internal server error"
    });
  }
});

module.exports = router;
