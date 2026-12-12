import { FastifyReply, FastifyRequest } from "fastify";
import { authService } from "../services/authService.js";
import { handleError } from "@lucasmcfidelis/events-catalog-common";
import { LoginUser } from "../interfaces/loginUserInterface.js";

export async function loginUserRoute(
  request: FastifyRequest<{ Body: LoginUser }>,
  reply: FastifyReply
) {
  try {
    const scenarioHeader = request.headers["x-mock-scenario"];

    const scenario =
      process.env.MOCK_USER === "true" && typeof scenarioHeader === "string"
        ? scenarioHeader
        : undefined;

    const userData = await authService.loginUser(request.body, scenario);

    // Gerar o token JWT com base nos dados do usuário retornados
    const userToken = request.server.generateToken({
      userId: userData.userId,
      userEmail: userData.userEmail,
      roleName: userData.roleName,
    });

    return reply.status(200).send({ message: "Login bem-sucedido", userToken });
  } catch (error) {
    return handleError(error, reply);
  }
}

export async function verifyTokenRoute(
  request: FastifyRequest<{ Headers: { authorization: string } }>,
  reply: FastifyReply
) {
  try {
    const response = await authService.validateUserToken(
      request.server,
      request.headers.authorization
    );

    return reply.status(200).send(response);
  } catch (error) {
    return handleError(error, reply);
  }
}
