import React, { useState, useEffect } from "react";
import { Navbar } from "./Componentes/Navbar";
import { FiltroCanchas } from "./Componentes/FiltroCanchas";
import { TarjetaCancha } from "./Componentes/TarjetasCancha";
import { DetalleModal } from "./Componentes/Detalle";
import { Carrito } from "./Componentes/Carrito";
import { CalendarioReserva } from "./Componentes/CalendarioReserva";
import './index.css';

// URLs de la API de Django REST Framework
const API_CANCHAS = "http://localhost:8000/api/canchas/"; 
const API_RESERVAS = "http://localhost:8000/api/reservas/";

// 1. Canchas registradas
const datosIniciales = [
  {
    id: 1,
    nombre: "Cancha Futbol 7 (Sin techo)",
    deporte: "Futbolito",
    precioHora: 25000,
    superficie: "Pasto Sintético",
    capacidad: "14 jugadores",
    imagen: "https://images.unsplash.com/photo-1529900748604-07564a03e7a6?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 2,
    nombre: "Cancha Futbol 7 (Techada)",
    deporte: "Futbolito",
    precioHora: 30000,
    superficie: "Pasto Sintético",
    capacidad: "14 jugadores",
    imagen: "https://images.unsplash.com/photo-1575361204480-aadea25e6e68?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 3,
    nombre: "Cancha Futbol 5 (Techada)",
    deporte: "Futbolito",
    precioHora: 22000,
    superficie: "Pasto Sintético Techado",
    capacidad: "10 jugadores",
    imagen: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 4,
    nombre: "Cancha Tenis ",
    deporte: "Tenis",
    precioHora: 18000,
    superficie: "Arcilla",
    capacidad: "2 a 4 jugadores",
    imagen: "https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 5,
    nombre: "Cancha Pádel ",
    deporte: "Pádel",
    precioHora: 20000,
    superficie: "Césped Sintético con Vidrio Templado",
    capacidad: "2 a 4 jugadores",
    imagen: "https://images.unsplash.com/photo-1554068865-24cecd4e34b8?auto=format&fit=crop&w=600&q=80"
  }
];

const obtenerFechaLocalISO = (fechaObj) => {//obtiene fecha local
  const offset = fechaObj.getTimezoneOffset() * 60000;//calcula desfase de horario local con UTC(3 horas en miliseg, 60000)
  return new Date(fechaObj.getTime() - offset).toISOString().split("T")[0];
};//Formato seria algo como: 2026-09-29T14:18:38:123

// Genera reservas iniciales sincronizadas con las claves estandarizadas (id, fechaClave)
const obtenerReservasBaseDinamicas = () => {
  const hoy = obtenerFechaLocalISO(new Date());
  const mananaObj = new Date();
  mananaObj.setDate(mananaObj.getDate() + 1);
  const manana = obtenerFechaLocalISO(mananaObj);

  return [
    {
      id: 1, // Cancha Fútbol 7 (Sin techo)
      fechaClave: hoy,
      hora: "15:00"
    },
    {
      id: 1, // Cancha Fútbol 7 (Sin techo)
      fechaClave: hoy,
      hora: "16:00"
    },
    {
      id: 2, // Cancha Fútbol 7 (Techada)
      fechaClave: manana,
      hora: "15:00"
    }
  ];
};

export function App() {
  const [canchas] = useState(datosIniciales);
  const [deporteSeleccionado, setDeporteSeleccionado] = useState("Todos");
  const [busqueda, setBusqueda] = useState("");
  const [precioMax, setPrecioMax] = useState(35000);
  const [canchaModal, setCanchaModal] = useState(null);
  const [canchaAReservar, setCanchaAReservar] = useState(null);
  const [reservas, setReservas] = useState([]);
  const [verCarrito, setVerCarrito] = useState(false);//comienza cerrado el carrito
  const [errorApi, setErrorApi] = useState("");
  const [reservasPagadas, setReservasPagadas] = useState([]);
  
  // 1. PETICIÓN GET: Obtener canchas desde la base de datos de Django
  const obtenerCanchas = async () => {
    try {
      const respuesta = await fetch(API_CANCHAS);
      if (!respuesta.ok) throw new Error("Error al conectar con la API de Django");
      const datos = await respuesta.json();
      setCanchas(datos);
      setErrorApi("");
    } catch (error) {
      console.error("Error cargando canchas:", error);
      setErrorApi("No se pudo conectar con el servidor Django.");
    }
  };

  // 2. PETICIÓN GET: Obtener reservas registradas en Django
  const obtenerReservas = async () => {
    try {
      const respuesta = await fetch(API_RESERVAS);
      if (!respuesta.ok) return;
      const datos = await respuesta.json();
      setReservasPagadas(datos);
    } catch (error) {
      console.error("Error cargando reservas:", error);
    }
  };

  useEffect(() => {
    obtenerCanchas();
    obtenerReservas();
  }, []);

  const agregarReserva = (reservaCompleta) => {
    setReservas((prev) => [...prev, reservaCompleta]);//reservas anteriores+nueva
  };
  const eliminarReserva = (indexAEliminar) => {
    setReservas((prev) => prev.filter((_, index) => index !== indexAEliminar));//conserva todos menos el eliminado
  };

  const finalizarReserva = async () => {
    if (reservas.length === 0) return;
    try {
      for (const item of reservas) {
        const payload = {
          cancha: item.canchaId || item.id,
          cliente: 1, // ID del cliente registrado en Django
          fechaClave: item.fechaClave,
          hora: item.hora,
        };
  
  const respuesta = await fetch(API_RESERVAS, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
    });

    if (!respuesta.ok) {
      const errorData = await respuesta.json();
      alert('Error al guardar reserva: ${JSON.stringify(errorData)}');
      return;
    }
  }
    alert("¡Pago realizado y reserva guardada en la base de datos de Django con éxito!");
    setReservas([]);
    setVerCarrito(false);
    obtenerReservas(); // Refrescar lista de reservas desde Django
    } catch (error) {
      console.error("Error al procesar reserva:", error);
      alert("Ocurrió un error al enviar los datos al servidor.");
    }
  };

  const canchasFiltradas = canchas.filter((cancha) => {
    const coincideDeporte = deporteSeleccionado === "Todos" || cancha.deporte === deporteSeleccionado;
    const coincideBusqueda = cancha.nombre.toLowerCase().includes(busqueda.toLowerCase());//todo a minus
    const coincidePrecio = cancha.precioHora <= precioMax;

    return coincideDeporte && coincideBusqueda && coincidePrecio;
  });//retorna true solo si se cumple las 3 condiciones
  const todasLasReservasOcupadas = [...reservas, ...reservasPagadas];
//reservas temporales (carrito)+ pagadas
  return (
    <div style={{
      minHeight: "100vh",
      paddingBottom: "3rem",
      fontFamily: "system-ui, -apple-system, sans-serif",
      backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.45), rgba(15, 23, 42, 0.45)), url('https://images.unsplash.com/photo-1589487391730-58f20eb2c308?auto=format&fit=crop&w=1920&q=80')`,
      backgroundSize: "cover",//imagen de fondo
      backgroundPosition: "center",
      backgroundAttachment: "fixed"
    }}>
      <Navbar 
        totalReservas={reservas.length} 
        onAbrirCarrito={() => setVerCarrito(!verCarrito)} 
      />
      
      <main style={{ maxWidth: "1080px", margin: "0 auto", padding: "2rem 1rem" }}>
        <h1 style={{ 
          textAlign: "center", 
          color: "#ffffff", 
          marginBottom: "1rem", 
          fontSize: "2.25rem", 
          fontWeight: "800",
          textShadow: "0 2px 10px rgba(0,0,0,0.6)"
        }}>
          Reserva tu Cancha
        </h1>

        <Carrito 
          verCarrito={verCarrito}
          setVerCarrito={setVerCarrito}
          reservas={reservas}
          eliminarReserva={eliminarReserva}
          finalizarReserva={finalizarReserva}
        />
        
        <FiltroCanchas 
          deporteSeleccionado={deporteSeleccionado} 
          setDeporteSeleccionado={setDeporteSeleccionado}
          busqueda={busqueda}
          setBusqueda={setBusqueda}
          precioMax={precioMax}
          setPrecioMax={setPrecioMax}
        />
        
        {canchasFiltradas.length === 0 ? (
          <div style={{ 
            textAlign: "center", 
            padding: "3rem", 
            color: "#ffffff", 
            backgroundColor: "rgba(15, 23, 42, 0.85)", 
            borderRadius: "16px",
            backdropFilter: "blur(8px)",
            border: "1px solid rgba(255, 255, 255, 0.15)"
          }}>
            No se encontraron canchas que coincidan con los filtros seleccionados.
          </div>
        ) : (//cuando si hay canchas con los filtros seleccionados
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "1.75rem", marginTop: "2rem" }}>
            {canchasFiltradas.map((cancha) => (
              <TarjetaCancha
                key={cancha.id}
                cancha={cancha}
                onVerDetalle={(c) => setCanchaModal(c)}
                onReservar={(c) => setCanchaAReservar(c)}
              />
            ))}
          </div>
        )}

        <DetalleModal cancha={canchaModal} onClose={() => setCanchaModal(null)} />
        <CalendarioReserva 
          cancha={canchaAReservar}
          onClose={() => setCanchaAReservar(null)}
          onConfirmarReserva={agregarReserva}
          reservasExistentes={todasLasReservasOcupadas}
        />
      </main>
    </div>
  );
}

export default App;