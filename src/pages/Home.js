import Welcome from "../components/Welcome";

const Home = () => {
  return (
    <div className="w-full  bg-transparent flex flex-col items-center justify-start">
      <section className="w-full max-w-screen-lg flex flex-col items-center text-center gap-8 px-4 py-8 sm:py-12">
        <Welcome />
      </section>
    </div>
  );
};

export default Home;
