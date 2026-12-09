import { useParams } from "react-router-dom";

export default function ProductView() {
    const { id } = useParams();

    return <h1>Detalle del Producto {id} </h1>;
}