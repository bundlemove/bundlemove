# For directories such as Glama, which start the MCP server in a container to check it.
# To use Bundlemove yourself you don't need this: npm start
FROM node:24-slim
WORKDIR /app
COPY package.json LICENSE NOTICE ./
COPY bin bin
COPY reference reference
COPY src src
COPY web web
USER node
CMD ["node", "bin/bundlemove.mjs", "mcp"]
