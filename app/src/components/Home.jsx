// src/components/Home.jsx
import React from "react";

function Home() {
  return (
    <div className="max-w-6xl mx-auto px-4 mt-10">
      {/* ---------- Our Story ---------- */}
      <h2 className="text-center text-4xl font-bold mb-6 text-gray-800">
        Our Story
      </h2>

      <p className="text-gray-700 leading-relaxed text-justify">
        We believe in good. We launched Fresh Pan Pizza Best Excuse Awards on
        our Facebook fan page. Fans were given situations where they had to come
        up with wacky and fun excuses. The person with the best excuse won the
        Best Excuse Badge and won Pizzeria’s vouchers. Their enthusiastic
        response proved that Pizzeria’s Fresh Pan Pizza is the Tastiest Pan
        Pizza Ever!
      </p>
      <br></br>
      <p className="text-gray-700 leading-relaxed text-justify">
        Ever since we launched the Tastiest Pan Pizza, ever, people have not
        been able to resist softtest, cheesiest, crunchiest, butteriest Domino's
        Fresh Pan Pizza. They have been leaving the stage in the middle of a
        performance and even finding excuses to be disqualified in a football
        match.
      </p>
      <br></br>
      <p className="text-gray-700 leading-relaxed text-justify">
        We launched Fresh Pan Pizza Best Excuse Awards on our Facebook fan page.
        Fans were given situations where they had to come up with wacky and fun
        excuses. The person with the best excuse won the Best Excuse Badge and
        won Pizzeria’s vouchers. Their enthusiastic response proved that
        Pizzeria’s Fresh Pan Pizza is the Tastiest Pan Pizza Ever!
      </p>

      {/* ---------- Ingredients Section ---------- */}
      <div className="grid md:grid-cols-2 gap-10 mt-12 items-center">
        <div>
          <img
            src="https://www.shutterstock.com/shutterstock/photos/2562956209/display_1500/stock-photo-woman-preparing-dough-for-pizza-near-table-in-kitchen-top-view-2562956209.jpg"
            alt="Ingredients"
            className="w-full h-80 object-cover rounded-2xl shadow-lg"
          />
        </div>

        <div>
          <h4 className="text-2xl font-semibold text-gray-600 mb-2">
            Ingredients
          </h4>
          <p className="text-gray-700 leading-relaxed">
            We’re ruthless about goodness. We have no qualms about tearing up a
            day-old lettuce leaf (straight from the farm), or steaming a baby
            carrot. Cut. Chop. Steam. Stir. While they’re still young and fresh
            – that’s our motto. It makes the kitchen a better place.
          </p>
        </div>
      </div>

      {/* ---------- Our Chefs Section ---------- */}
      <div className="grid md:grid-cols-2 gap-10 mt-16 items-center">
        <div className="order-2 md:order-1">
          <h4 className="text-2xl font-semibold text-gray-600 mb-2">
            Our Chefs
          </h4>
          <p className="text-gray-700 leading-relaxed">
            They make sauces sing and salads dance. They create magic with
            skill, knowledge, passion, and stirring spoons. They make goodness
            so good, it doesn’t know what to do with itself. We do though. We
            send it to you.
          </p>
        </div>

        <div className="order-1 md:order-2">
          <img
            src="https://www.shutterstock.com/image-photo/female-chef-kitchen-600w-437116033.jpg"
            alt="Chef"
            className="w-full h-80 object-cover rounded-2xl shadow-lg"
          />
        </div>
      </div>

      {/* ---------- Delivery Section ---------- */}
      <div className="grid md:grid-cols-2 gap-10 mt-16 items-center">
        <div>
          <img
            src="https://www.shutterstock.com/shutterstock/photos/2513961667/display_1500/stock-photo-kitchen-timer-countdown-with-alarm-2513961667.jpg"
            alt="Timer"
            className="w-full h-72 object-cover rounded-2xl shadow-lg mb-3"
          />
        </div>

        <div>
          <h3 className="text-3xl font-bold text-gray-600">
            45 Minutes Delivery
          </h3>
        </div>
      </div>

      {/* ---------- Footer ---------- */}
      <footer className="text-center mt-16 text-gray-500 text-sm border-t pt-6">
        © 2025 Pizzeria. All rights reserved.
      </footer>
    </div>
  );
}

export default Home;
