app.get("/test-email", async (req, res) => {
  try {
    await sendEmail({
      to: "sk6306210@gmail.com",
      subject: "Portfolio Email Test",
      text: "Email is working!",
    });

    res.send("Email sent successfully!");
  } catch (error) {
    console.error(error);
    res.status(500).send("Email failed");
  }
});
