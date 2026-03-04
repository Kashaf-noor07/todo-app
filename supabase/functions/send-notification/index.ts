import { serve } from "https://deno.land/std/http/server.ts";

serve(async (req) => {
  try {
    const { token, title, body } = await req.json();

    if (!token) {
      return new Response(
        JSON.stringify({ error: "Missing push token" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const message = {
      to: token,
      sound: "default",
      title: title,
      body: body,
      priority: "high",
      _displayInForeground: true,
      channelId: "task-reminders",
    };

    const expoResponse = await fetch("https://exp.host/--/api/v2/push/send", {
      method: "POST",
      headers: {
        "Accept": "application/json",
        "Content-Type": "application/json",
        "Accept-Encoding": "gzip, deflate",
      },
      body: JSON.stringify(message),
    });

    const expoData = await expoResponse.json();

    return new Response(
      JSON.stringify({ 
        success: expoResponse.ok, 
        data: expoData,
        message: "Notification sent to Expo"
      }),
      { 
        status: 200,
        headers: { "Content-Type": "application/json" } 
      }
    );
  } catch (error: any) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
});