<?php
ini_set("display_errors", 0); // Desactivar la visualización de errores en la salida
ini_set("log_errors", 1); // Habilitar el registro de errores
ini_set("error_log", "/tmp/php-error.log"); // Ruta al archivo de log de errores
error_reporting(E_ALL); // Reportar todos los errores

require_once __DIR__ . '/config.php';


class Database {
    private $connection;
    
    public function __construct() {
        $this->connect();
    }
    
    private function connect() {
        try {
            $this->connection = new mysqli(DB_HOST, DB_USER, DB_PASSWORD, DB_DATABASE);
            
            if ($this->connection->connect_error) {
                // Registrar el error de conexión en el log
                error_log("Database connection error: " . $this->connection->connect_error);
                throw new Exception("Error de conexión a la base de datos.");
            }
            
            // Configurar charset
            $this->connection->set_charset("utf8");
            
        } catch (Exception $e) {
            // Registrar cualquier otra excepción de conexión
            error_log("Database connection exception: " . $e->getMessage());
            throw $e;
        }
    }
    
    public function getConnection() {
        return $this->connection;
    }
    
    public function close() {
        if ($this->connection) {
            $this->connection->close();
        }
    }
    
    public function __destruct() {
        $this->close();
    }
}
?>

