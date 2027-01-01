const express = require("express");
const router = express.Router();

const { supabase } = require("./supabase");

// ثبت نام
router.post("/register", async (req, res) => {
  try {
    const { email, password, username } = req.body;

    if (!email || !password || !username) {
      return res.status(400).json({
        error: "لطفاً تمام اطلاعات را وارد کنید"
      });
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username
        }
      }
    });

    if (error) throw error;

    res.json({
      message: "ثبت نام با موفقیت انجام شد",
      user: data.user
    });

  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

// ورود
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const { data, error } =
      await supabase.auth.signInWithPassword({
        email,
        password
      });

    if (error) throw error;

    res.json({
      message: "ورود موفقیت آمیز بود",
      user: data.user,
      session: data.session
    });

  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

module.exports = router;
