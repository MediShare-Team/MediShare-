
const sendOtpEmail = async (email, otp, purpose = "verification") => {
    const subject =
        purpose === "reset"
            ? "MediShare Password Reset OTP"
            : "MediShare Email Verification OTP";

    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
            "accept": "application/json",
            "api-key": process.env.MediShare_Brevo,
            "content-type": "application/json"
        },
        body: JSON.stringify({
            sender: {
                name: "MediShare",
                email: "advitiandanur10@gmail.com"
            },
            to: [{ email }],
            subject,
            textContent: `Your MediShare OTP is ${otp}. It is valid for 5 minutes. Do not share it with anyone.`,
            htmlContent: `
                <div style="font-family: Arial, sans-serif;">
                    <h2>MediShare</h2>
                    <p>Your OTP is:</p>
                    <h1>${otp}</h1>
                    <p>This OTP is valid for 5 minutes.</p>
                    <p>Do not share it with anyone.</p>
                </div>
            `
        })
    });

    const result = await response.json();

    if (!response.ok) {
        console.error("Brevo email error:", result);
        throw new Error(result.message || "Failed to send OTP email");
    }

    console.log("OTP email sent successfully:", result.messageId);
    return result;
};

module.exports = sendOtpEmail;
